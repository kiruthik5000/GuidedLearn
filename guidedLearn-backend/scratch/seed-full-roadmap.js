import mongoose from "mongoose";
import Roadmap from "../models/roadmap.js";
import Node from "../models/node.js";
import Question from "../models/question.js";
import sqlQuestion from "../models/sqlQuestion.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/guidedlearn";

const seedFullRoadmap = async () => {
    try {
        console.log("==================================================");
        console.log("CONNECTING TO DATABASE...");
        console.log("==================================================");
        await mongoose.connect(MONGODB_URI);
        console.log("✔ Connected to MongoDB successfully.\n");

        const roadmapId = "fullstack-master";

        // 1. CLEANUP PREVIOUS DATA
        console.log("Cleaning up old data for 'fullstack-master'...");
        await Roadmap.deleteOne({ id: roadmapId });
        await Node.deleteMany({ roadmapId });
        
        const nodeIds = [
            "fs-node-1",
            "fs-node-2",
            "fs-node-2-opt",
            "fs-node-3",
            "fs-node-sql",
            "fs-node-4",
            "fs-node-4-opt",
            "fs-node-5"
        ];
        await Question.deleteMany({ nodeId: { $in: nodeIds } });
        await sqlQuestion.deleteMany({ nodeId: { $in: nodeIds } });
        console.log("✔ Cleanup completed successfully.\n");

        // 2. CREATE ROADMAP
        console.log("Creating Roadmap...");
        const roadmapObj = new Roadmap({
            id: roadmapId,
            title: "Full-Stack Web Developer Pathway",
            slug: "fullstack-master",
            description: "A comprehensive track covering browser fundamentals, frontend structures, scripting languages, server-side design patterns, containers, and web deployment pipelines.",
            category: "BACKEND"
        });
        await roadmapObj.save();
        console.log(`✔ Created Roadmap: "${roadmapObj.title}" (${roadmapObj.id})\n`);

        // 3. CREATE NODES (MIXING 'QUIZ', 'SQL_TEST', AND 'CONTENT_ONLY' TYPES)
        console.log("Creating Topic Nodes...");
        const nodes = [
            {
                id: "fs-node-1",
                roadmapId: roadmapId,
                parentId: "",
                title: "1. Web Architecture Fundamentals",
                description: "Learn client-server models, IP networking, request/response lifecycle, and browser page loading processes.",
                order: 1,
                isOptional: false,
                contentType: "CONTENT_ONLY", // Manual check completion
                content: "# Web Architecture & Networking\n\nTo build web apps, you must first understand how clients and servers communicate.\n\n## Client-Server Model\n\n- **Client**: Typically a browser sending requests.\n- **Server**: Receives request packets, executes logic, and yields back response payloads.\n\n## HTTP Lifecycle\n\n1. **DNS Lookup**: Translation of domain strings into numeric IP addresses.\n2. **TCP Handshake**: Securing connections.\n3. **Request/Response**: Exchanging HTML/CSS/JS resources."
            },
            {
                id: "fs-node-2",
                roadmapId: roadmapId,
                parentId: "fs-node-1",
                title: "2. HTML5 & CSS3 Core",
                description: "Master document semantic layout structures, forms, standard styles, Flexbox, and CSS Grid layouts.",
                order: 2,
                isOptional: false,
                contentType: "QUIZ", // Requires quiz completion
                passingScore: 70,
                content: "# HTML5 & CSS3 Layouts\n\nStructure documents cleanly using semantic markers, and style pages using modern CSS modules.\n\n## Flexbox Flexing\n\n```css\n.parent {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n```\n\n## Grid Layouts\n\n```css\n.grid-parent {\n  display: grid;\n  grid-template-columns: repeat(12, 1fr);\n  gap: 16px;\n}\n```"
            },
            {
                id: "fs-node-2-opt",
                roadmapId: roadmapId,
                parentId: "fs-node-2",
                title: "Tailwind Utility CSS (Extra)",
                description: "An extra branch learning atomic utility classes to speed up visual styling. Optional.",
                order: 3,
                isOptional: true,
                contentType: "CONTENT_ONLY", // Manual check completion (no quiz)
                content: "# Tailwind Utility-First CSS\n\nTailwind lets you style components directly in HTML markdown markup.\n\n## Pros\n- Rapid prototyping\n- Zero CSS stylesheet bloating\n- Configurable styling tokens"
            },
            {
                id: "fs-node-3",
                roadmapId: roadmapId,
                parentId: "fs-node-2",
                title: "3. JavaScript Programming Core",
                description: "Understand variables, logic branching, loops, array methods, DOM manipulation, promises, and async patterns.",
                order: 4,
                isOptional: false,
                contentType: "QUIZ", // Requires quiz completion
                passingScore: 70,
                content: "# JavaScript Logic & Async Flow\n\nJavaScript runs client-side inside the browser sandbox engine to support dynamic DOM mutation.\n\n## Array Manipulation\n\n```javascript\nconst data = [1, 2, 3];\nconst squared = data.map(n => n * n);\n```\n\n## Asynchronous Promises\n\n```javascript\nfetch('/api/users')\n  .then(res => res.json())\n  .then(data => console.log(data));\n```"
            },
            {
                id: "fs-node-sql",
                roadmapId: roadmapId,
                parentId: "fs-node-3",
                title: "4. SQL Database Fundamentals",
                description: "Master relational query writing using structured queries (SELECT, JOIN, WHERE, and aggregates).",
                order: 5,
                isOptional: false,
                contentType: "SQL_TEST", // Requires SQL test completion
                passingScore: 70,
                content: "# SQL Querying & Relational Databases\n\nRelational databases organize structured data tables linked by key relations.\n\n## Basic Query\n\n```sql\nSELECT name, email FROM users WHERE age > 21;\n```\n\n## Join Query\n\n```sql\nSELECT orders.id, users.name \nFROM orders \nINNER JOIN users ON orders.user_id = users.id;\n```"
            },
            {
                id: "fs-node-4",
                roadmapId: roadmapId,
                parentId: "fs-node-sql",
                title: "5. Node.js & Express REST APIs",
                description: "Build server-side backends handling HTTP routes, request parsing, JSON formatting, and database queries.",
                order: 6,
                isOptional: false,
                contentType: "QUIZ", // Requires quiz completion
                passingScore: 70,
                content: "# Express API Design\n\nDesign server-side application endpoints to persist information.\n\n## Basic Route Routing\n\n```javascript\nimport express from 'express';\nconst app = express();\n\napp.get('/api/health', (req, res) => {\n  res.json({ status: 'UP' });\n});\n```"
            },
            {
                id: "fs-node-4-opt",
                roadmapId: roadmapId,
                parentId: "fs-node-4",
                title: "Docker Containerization (Extra)",
                description: "An optional module learning how to bundle code inside containers for consistent deployment environments.",
                order: 7,
                isOptional: true,
                contentType: "CONTENT_ONLY", // Manual check completion (no quiz)
                content: "# Docker Containers\n\nDocker packs code dependencies together into isolated image files.\n\n## Basic Dockerfile\n\n```dockerfile\nFROM node:18\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD [\"node\", \"app.js\"]\n```"
            },
            {
                id: "fs-node-5",
                roadmapId: roadmapId,
                parentId: "fs-node-4",
                title: "6. Production Deployment Pipelines",
                description: "Learn about cloud platforms (Heroku, AWS), environmental variables, SSL certs, and CI/CD workflows.",
                order: 8,
                isOptional: false,
                contentType: "CONTENT_ONLY", // Manual check completion
                content: "# Cloud Deployments & CI/CD\n\nDeploying code to staging or production environments.\n\n## Key Practices\n- Never bundle secret keys in code files; pull from environment configs (`process.env.SECRET`)\n- Automate build checks via GitHub Actions"
            }
        ];

        for (const node of nodes) {
            const nodeObj = new Node(node);
            await nodeObj.save();
            console.log(`  - Created Node: "${node.title}" [Type: ${node.contentType}]`);
        }
        console.log("✔ Created all nodes successfully.\n");

        // 4. CREATE QUESTIONS FOR 'QUIZ' NODES
        console.log("Creating Quiz Questions...");
        const questions = [
            // Questions for fs-node-2 (HTML & CSS Layouts)
            {
                id: "q-fs-2-1",
                nodeId: "fs-node-2",
                questionText: "Which display property aligns flex items dynamically inside a one-dimensional row?",
                type: "MCQ",
                options: ["display: grid", "display: inline", "display: flex", "display: block"],
                correctAnswer: 2
            },
            {
                id: "q-fs-2-2",
                nodeId: "fs-node-2",
                questionText: "HTML forms can only use GET requests to submit user entries.",
                type: "TRUE_FALSE",
                correctAnswer: false
            },

            // Questions for fs-node-3 (JavaScript Core)
            {
                id: "q-fs-3-1",
                nodeId: "fs-node-3",
                questionText: "Which keyword guarantees variables cannot be reassigned after declaration?",
                type: "MCQ",
                options: ["var", "let", "define", "const"],
                correctAnswer: 3
            },
            {
                id: "q-fs-3-2",
                nodeId: "fs-node-3",
                questionText: "Which of these are valid asynchronous primitives in modern JavaScript?",
                type: "MULTIPLE_SELECT",
                options: ["Promises", "Loops", "async/await", "if/else logic"],
                correctAnswer: [0, 2]
            },

            // Questions for fs-node-4 (Express & Node.js REST APIs)
            {
                id: "q-fs-4-1",
                nodeId: "fs-node-4",
                questionText: "What is the standard HTTP method used to retrieve resources from an API?",
                type: "MCQ",
                options: ["POST", "GET", "PUT", "DELETE"],
                correctAnswer: 1
            },
            {
                id: "q-fs-4-2",
                nodeId: "fs-node-4",
                questionText: "Express requires database connections to be initialized prior to server startups.",
                type: "TRUE_FALSE",
                correctAnswer: false
            }
        ];

        for (const q of questions) {
            const questionObj = new Question(q);
            await questionObj.save();
            console.log(`  - Created Question: "${q.id}" for Node "${q.nodeId}"`);
        }
        console.log("✔ Created all quiz questions successfully.\n");

        // 5. CREATE QUESTIONS FOR 'SQL_TEST' NODES
        console.log("Creating SQL Test Questions...");
        const sqlQuestions = [
            {
                id: "q-sql-1",
                nodeId: "fs-node-sql",
                questionText: "Write a SQL query to select the email address and age for all users who are older than 18 from the users table.",
                correctQuery: "SELECT email, age FROM users WHERE age > 18;",
                points: 1
            },
            {
                id: "q-sql-2",
                nodeId: "fs-node-sql",
                questionText: "Write a SQL query to get the total number of enrolled roadmaps (aliased as total_enrollments) from the enrollments table.",
                correctQuery: "SELECT COUNT(*) AS total_enrollments FROM enrollments;",
                points: 1
            }
        ];

        for (const sq of sqlQuestions) {
            const sqlObj = new sqlQuestion(sq);
            await sqlObj.save();
            console.log(`  - Created SQL Question: "${sq.id}" for Node "${sq.nodeId}"`);
        }
        console.log("✔ Created all SQL questions successfully.\n");

        console.log("==================================================");
        console.log("DATABASE SEEDING COMPLETED SUCCESSFULLY!");
        console.log("==================================================");
    } catch (e) {
        console.error("\n❌ DATABASE SEEDING FAILED:");
        console.error(e.message);
    } finally {
        await mongoose.connection.close();
        console.log("Database connection closed.");
    }
};

seedFullRoadmap();
