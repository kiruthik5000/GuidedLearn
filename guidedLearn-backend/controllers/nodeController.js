import Node from "../models/node.js";
import Question from "../models/question.js";
import UserProgress from "../models/userProgress.js";
import sqlQuestion from "../models/sqlQuestion.js";

// Get all nodes (optionally filter by roadmapId, with lock status + user progress)
const getNodes = async (req, res) => {
    try {
        const { roadmapId, userId } = req.query;
        const filter = roadmapId ? { roadmapId } : {};
        const nodes = await Node.find(filter).sort({ order: 1 }).lean();

        if (userId) {
            // Fetch all user progress for these nodes
            const nodeObjectIds = nodes.map(n => n._id);
            const progressList = await UserProgress.find({
                userId,
                resourceId: { $in: nodeObjectIds }
            }).lean();

            const progressMap = {};
            progressList.forEach(p => {
                progressMap[p.resourceId.toString()] = p;
            });

            // Build a map of custom id -> status for parent lookup
            const idToStatus = {};
            nodes.forEach(n => {
                const prog = progressMap[n._id.toString()];
                idToStatus[n.id] = prog ? prog.status : 'NOT_STARTED';
            });

            // Annotate each node
            nodes.forEach(n => {
                const prog = progressMap[n._id.toString()];
                n.status = prog ? prog.status : 'NOT_STARTED';
                n.bestScore = prog ? (prog.bestScore || 0) : 0;
                n.contentType = n.contentType || 'QUIZ';

                // Lock logic: node is locked if any prerequisite or parent is not DONE
                const prereqs = Array.isArray(n.prerequisites) && n.prerequisites.length > 0
                    ? n.prerequisites
                    : (n.parentId ? [n.parentId] : []);

                if (prereqs.length === 0) {
                    n.locked = false; // root nodes are always unlocked
                } else {
                    n.locked = prereqs.some(prereqId => idToStatus[prereqId] !== 'DONE');
                }
            });
        } else {
            // No userId, just return nodes without lock info
            nodes.forEach(n => {
                n.status = 'NOT_STARTED';
                n.bestScore = 0;
                n.locked = false;
                n.contentType = n.contentType || 'QUIZ';
            });
        }

        return res.status(200).json(nodes);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch nodes", error: error.message });
    }
};

// Get node by ID
const getNodeById = async (req, res) => {
    try {
        const { id } = req.params;
        const node = await Node.findById(id);
        if (!node) {
            return res.status(404).json({ message: "Node not found" });
        }
        return res.status(200).json(node);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch the node", error: error.message });
    }
};

// Create a new node
const createNode = async (req, res) => {
    try {
        const { id, roadmapId, parentId, title, description, content, order, isOptional, passingScore, contentType } = req.body;
        if (!id || !title) {
            return res.status(400).json({ message: "id and title are required fields." });
        }

        const newNode = new Node({ id, roadmapId, parentId, title, description, content, order, isOptional, passingScore, contentType });
        await newNode.save();
        return res.status(201).json(newNode);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create node", error: error.message });
    }
};

// GET questions for a node (strip correctAnswer!)
const getQuestions = async (req, res) => {
    try {
        const { id } = req.params; // node custom id
        const questions = await Question.find({ nodeId: id }).select('-correctAnswer').lean();
        return res.status(200).json(questions);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch questions", error: error.message });
    }
};

// POST create a question for a node
const createQuestion = async (req, res) => {
    try {
        const { id: nodeId } = req.params;
        const { id, questionText, type, options, correctAnswer, points } = req.body;
        if (!id || !questionText || correctAnswer === undefined) {
            return res.status(400).json({ message: "id, questionText, and correctAnswer are required." });
        }
        const question = new Question({ id, nodeId, questionText, type, options, correctAnswer, points });
        await question.save();
        return res.status(201).json(question);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create question", error: error.message });
    }
};

// Helper: check if submitted answer matches correct answer
const isCorrect = (submitted, correct) => {
    if (Array.isArray(correct)) {
        // MULTIPLE_SELECT: submitted must be array with same elements
        if (!Array.isArray(submitted)) return false;
        if (submitted.length !== correct.length) return false;
        const sortedSubmitted = [...submitted].sort();
        const sortedCorrect = [...correct].sort();
        return sortedSubmitted.every((val, idx) => val === sortedCorrect[idx]);
    }
    // MCQ / TRUE_FALSE: direct equality
    return submitted === correct;
};

// POST submit quiz answers for a node
const submitQuiz = async (req, res) => {
    try {
        const { id: nodeId } = req.params;
        const { userId, answers } = req.body;

        if (!userId || !answers) {
            return res.status(400).json({ message: "userId and answers are required." });
        }

        const node = await Node.findOne({ id: nodeId });
        if (!node) {
            return res.status(404).json({ message: "Node not found." });
        }

        const questions = await Question.find({ nodeId });

        let earned = 0;
        let total = 0;
        questions.forEach(q => {
            total += q.points;
            const submitted = answers.find(a => a.questionId === q.id);
            if (submitted && isCorrect(submitted.answer, q.correctAnswer)) {
                earned += q.points;
            }
        });

        const scorePct = total > 0 ? Math.round((earned / total) * 100) : 0;
        const passed = scorePct >= node.passingScore;

        // Build the update object
        const updateObj = {
            $set: { nodeId: node._id },
            $max: { bestScore: scorePct },
            $push: { attempts: { score: scorePct, submittedAt: new Date() } }
        };

        if (passed) {
            updateObj.$set.status = 'DONE';
            updateObj.$set.completedAt = new Date();
        }

        let progress = await UserProgress.findOneAndUpdate(
            { userId, resourceId: node._id },
            updateObj,
            { upsert: true, new: true, returnDocument: 'after' }
        );

        // If not passed and status was NOT_STARTED, move to IN_PROGRESS
        if (!passed && progress.status === 'NOT_STARTED') {
            progress.status = 'IN_PROGRESS';
            await progress.save();
        }

        return res.status(200).json({
            score: scorePct,
            passed,
            correctCount: earned,
            total: questions.length,
            bestScore: progress.bestScore
        });
    } catch (error) {
        return res.status(500).json({ message: "Failed to submit quiz", error: error.message });
    }
};

// GET SQL questions for a node (strip correctQuery!)
const getSqlQuestions = async (req, res) => {
    try {
        const { id } = req.params; // node custom id
        const questions = await sqlQuestion.find({ nodeId: id }).select('-correctQuery').lean();
        return res.status(200).json(questions);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch SQL questions", error: error.message });
    }
};

// POST create a SQL question for a node
const createSqlQuestion = async (req, res) => {
    try {
        const { id: nodeId } = req.params;
        const { id, questionText, correctQuery, points, snapshots, tableImages } = req.body;
        if (!id || !questionText || !correctQuery) {
            return res.status(400).json({ message: "id, questionText, and correctQuery are required." });
        }
        const question = new sqlQuestion({ id, nodeId, questionText, correctQuery, points, snapshots, tableImages });
        await question.save();
        return res.status(201).json(question);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create SQL question", error: error.message });
    }
};

// Helper: check if submitted SQL query matches correct query
const isSqlCorrect = (submitted, correct) => {
    if (!submitted || !correct) return false;
    const clean = (str) => {
        return str
            .toLowerCase()
            .replace(/[\s\n\r\t]+/g, ' ') // collapse all whitespace to single spaces
            .trim()
            .replace(/;+$/, '')          // remove trailing semicolons
            .trim();
    };
    return clean(submitted) === clean(correct);
};

// POST submit SQL answers for a node using the evaluation microservice
const submitSqlTest = async (req, res) => {
    try {
        const { id: nodeId } = req.params;
        const { userId, answers } = req.body; // answers: [{ questionId, answer }]

        if (!userId || !answers) {
            return res.status(400).json({ message: "userId and answers are required." });
        }

        const node = await Node.findOne({ id: nodeId });
        if (!node) {
            return res.status(404).json({ message: "Node not found." });
        }

        const questions = await sqlQuestion.find({ nodeId });

        let earned = 0;
        let total = 0;
        const evaluations = [];
        const EVALUATION_SERVICE_URL = process.env.EVALUATION_SERVICE_URL || "http://localhost:3000";

        for (const q of questions) {
            total += q.points;
            const submitted = answers.find(a => a.questionId === q.id);
            let isCorrect = false;
            let evalData = null;
            let evalError = null;

            if (submitted && submitted.answer) {
                const snapshotName = (Array.isArray(q.snapshots) && q.snapshots.length > 0)
                    ? q.snapshots[0]
                    : (q.snapshots || "test_v1.db");

                try {
                    const evalRes = await fetch(`${EVALUATION_SERVICE_URL}/api/evaluate/sql`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            snapshot_name: snapshotName,
                            actualQuery: q.correctQuery,
                            userQuery: submitted.answer
                        })
                    });

                    const resBody = await evalRes.json();
                    if (evalRes.ok && resBody.success) {
                        evalData = resBody.data;
                        const expectedStr = JSON.stringify(evalData.expectedResult || []);
                        const userStr = JSON.stringify(evalData.userResults || []);
                        isCorrect = (expectedStr === userStr);
                    } else {
                        evalError = resBody.error || "Query evaluation failed";
                        isCorrect = false;
                    }
                } catch (err) {
                    console.warn("Evaluation service unreachable, falling back to local query comparison:", err.message);
                    isCorrect = isSqlCorrect(submitted.answer, q.correctQuery);
                    evalError = `Evaluation service unreachable: ${err.message}`;
                }
            }

            if (isCorrect) {
                earned += q.points;
            }

            evaluations.push({
                questionId: q.id,
                passed: isCorrect,
                userQuery: submitted?.answer || "",
                evaluation: {
                    expectedResult: evalData?.expectedResult || null,
                    userResults: evalData?.userResults || null,
                    expectedQuery: q.correctQuery,
                    userQuery: submitted?.answer || "",
                    error: evalError
                }
            });
        }

        const scorePct = total > 0 ? Math.round((earned / total) * 100) : 0;
        const passed = scorePct >= node.passingScore;

        // Build the update object
        const updateObj = {
            $set: { nodeId: node._id },
            $max: { bestScore: scorePct },
            $push: { attempts: { score: scorePct, submittedAt: new Date() } }
        };

        if (passed) {
            updateObj.$set.status = 'DONE';
            updateObj.$set.completedAt = new Date();
        }

        let progress = await UserProgress.findOneAndUpdate(
            { userId, resourceId: node._id },
            updateObj,
            { upsert: true, new: true, returnDocument: 'after' }
        );

        if (!passed && progress.status === 'NOT_STARTED') {
            progress.status = 'IN_PROGRESS';
            await progress.save();
        }

        return res.status(200).json({
            score: scorePct,
            passed,
            correctCount: earned,
            total: questions.length,
            bestScore: progress.bestScore,
            evaluations
        });
    } catch (error) {
        return res.status(500).json({ message: "Failed to submit SQL test", error: error.message });
    }
};

export default {
    getNodeById,
    getNodes,
    createNode,
    getQuestions,
    createQuestion,
    submitQuiz,
    getSqlQuestions,
    createSqlQuestion,
    submitSqlTest
};