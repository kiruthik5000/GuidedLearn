const API_BASE = "http://localhost:5050/api";

const runQuizTests = async () => {
    console.log("=========================================");
    console.log("STARTING QUIZ FEATURE INTEGRATION TEST");
    console.log("=========================================\n");

    const testUser = {
        username: "quiz_tester_" + Math.floor(Math.random() * 10000),
        email: `quiz_tester_${Math.floor(Math.random() * 10000)}@guidedlearn.com`,
        password: "testpassword123"
    };

    let userId = null;
    const roadmapId = "quiz-test-roadmap-" + Math.floor(Math.random() * 1000);
    const nodeAId = "node-a-" + Math.floor(Math.random() * 10000);
    const nodeBId = "node-b-" + Math.floor(Math.random() * 10000);

    try {
        // 1. Register User
        console.log("Test 1: Register User...");
        const registerRes = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(testUser)
        });
        const registerData = await registerRes.json();
        if (registerRes.status !== 201) throw new Error(`Register failed: ${JSON.stringify(registerData)}`);
        userId = registerData.user._id;
        console.log(`✔ Registered user: ${userId}\n`);

        // 2. Create Roadmap
        console.log("Test 2: Create Roadmap...");
        const rmRes = await fetch(`${API_BASE}/roadmaps`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: roadmapId,
                title: "Quiz Test Roadmap",
                description: "Testing quiz feature",
                category: "TEST"
            })
        });
        if (rmRes.status !== 201) throw new Error("Create roadmap failed");
        console.log(`✔ Created roadmap: ${roadmapId}\n`);

        // 3. Create 2 nodes (node-a is root, node-b requires node-a DONE)
        console.log("Test 3: Create Nodes with content & passingScore...");
        const nodeA = await fetch(`${API_BASE}/nodes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: nodeAId,
                roadmapId,
                parentId: "",
                title: "Node A (Root)",
                description: "First node",
                content: "# Node A\n\nThis is **root** content.",
                order: 1,
                passingScore: 50
            })
        });
        const nodeAData = await nodeA.json();
        if (nodeA.status !== 201) throw new Error("Create node-a failed");

        const nodeB = await fetch(`${API_BASE}/nodes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: nodeBId,
                roadmapId,
                parentId: nodeAId,
                title: "Node B (Child)",
                description: "Second node",
                content: "# Node B\n\nThis node requires node-a.",
                order: 2,
                passingScore: 70
            })
        });
        if (nodeB.status !== 201) throw new Error("Create node-b failed");
        console.log(`✔ Created nodes with content fields\n`);

        // 4. Create Questions for node-a
        console.log("Test 4: Create Questions for node-a...");
        const questions = [
            { id: "qa-1-" + nodeAId, questionText: "Is 2+2=4?", type: "TRUE_FALSE", options: [], correctAnswer: true, points: 1 },
            { id: "qa-2-" + nodeAId, questionText: "What is 3+3?", type: "MCQ", options: ["5", "6", "7", "8"], correctAnswer: 1, points: 1 }
        ];
        for (const q of questions) {
            const qRes = await fetch(`${API_BASE}/nodes/${nodeAId}/questions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(q)
            });
            if (qRes.status !== 201) throw new Error(`Create question ${q.id} failed`);
        }
        console.log(`✔ Created ${questions.length} questions\n`);

        // 5. Fetch Questions (verify correctAnswer is stripped)
        console.log("Test 5: Fetch Questions (correctAnswer must be stripped)...");
        const fetchQRes = await fetch(`${API_BASE}/nodes/${nodeAId}/questions`);
        const fetchedQuestions = await fetchQRes.json();
        if (fetchQRes.status !== 200) throw new Error("Fetch questions failed");
        const hasCorrectAnswer = fetchedQuestions.some(q => q.correctAnswer !== undefined);
        if (hasCorrectAnswer) throw new Error("SECURITY ISSUE: correctAnswer was returned in GET!");
        console.log(`✔ Fetched ${fetchedQuestions.length} questions, correctAnswer properly stripped\n`);

        // 6. Fetch Nodes with userId (verify lock status)
        console.log("Test 6: Fetch Nodes with lock status...");
        const nodesRes = await fetch(`${API_BASE}/nodes?roadmapId=${roadmapId}&userId=${userId}`);
        const nodesWithLock = await nodesRes.json();
        if (nodesRes.status !== 200) throw new Error("Fetch nodes failed");
        const nodeALock = nodesWithLock.find(n => n.id === nodeAId);
        const nodeBLock = nodesWithLock.find(n => n.id === nodeBId);
        if (nodeALock.locked !== false) throw new Error("Root node should be unlocked!");
        if (nodeBLock.locked !== true) throw new Error("Child node should be locked (parent not DONE)!");
        console.log(`✔ node-a: locked=${nodeALock.locked}, node-b: locked=${nodeBLock.locked}\n`);

        // 7. Submit quiz with WRONG answers (should fail)
        console.log("Test 7: Submit quiz with wrong answers (expect fail)...");
        const wrongRes = await fetch(`${API_BASE}/nodes/${nodeAId}/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId,
                answers: [
                    { questionId: "qa-1-" + nodeAId, answer: false },  // wrong
                    { questionId: "qa-2-" + nodeAId, answer: 0 }       // wrong
                ]
            })
        });
        const wrongData = await wrongRes.json();
        if (wrongRes.status !== 200) throw new Error("Submit quiz failed");
        if (wrongData.passed !== false) throw new Error("Should have FAILED with wrong answers");
        if (wrongData.score !== 0) throw new Error("Score should be 0");
        console.log(`✔ Quiz failed as expected: score=${wrongData.score}%, passed=${wrongData.passed}\n`);

        // 8. Submit quiz with CORRECT answers (should pass)
        console.log("Test 8: Submit quiz with correct answers (expect pass)...");
        const correctRes = await fetch(`${API_BASE}/nodes/${nodeAId}/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId,
                answers: [
                    { questionId: "qa-1-" + nodeAId, answer: true },  // correct
                    { questionId: "qa-2-" + nodeAId, answer: 1 }      // correct
                ]
            })
        });
        const correctData = await correctRes.json();
        if (correctRes.status !== 200) throw new Error("Submit quiz failed");
        if (correctData.passed !== true) throw new Error("Should have PASSED with correct answers");
        if (correctData.score !== 100) throw new Error(`Score should be 100, got ${correctData.score}`);
        console.log(`✔ Quiz passed: score=${correctData.score}%, passed=${correctData.passed}, bestScore=${correctData.bestScore}%\n`);

        // 9. Verify node-b is NOW UNLOCKED (parent node-a is DONE)
        console.log("Test 9: Verify node-b unlocked after parent pass...");
        const nodesRes2 = await fetch(`${API_BASE}/nodes?roadmapId=${roadmapId}&userId=${userId}`);
        const nodesAfterPass = await nodesRes2.json();
        const nodeBAfter = nodesAfterPass.find(n => n.id === nodeBId);
        if (nodeBAfter.locked !== false) throw new Error("node-b should be UNLOCKED now that node-a is DONE!");
        console.log(`✔ node-b is now unlocked! locked=${nodeBAfter.locked}\n`);

        // 10. Verify progress has attempts history
        console.log("Test 10: Verify progress tracking with attempts...");
        const progressRes = await fetch(`${API_BASE}/progress/user/${userId}`);
        const progressList = await progressRes.json();
        const nodeAProgress = progressList.find(p => p.resourceId === nodeAData._id);
        if (!nodeAProgress) throw new Error("Progress for node-a not found");
        if (nodeAProgress.status !== "DONE") throw new Error("node-a should be DONE");
        if (nodeAProgress.bestScore !== 100) throw new Error(`bestScore should be 100, got ${nodeAProgress.bestScore}`);
        if (!nodeAProgress.attempts || nodeAProgress.attempts.length < 2) throw new Error("Should have at least 2 attempts");
        console.log(`✔ Progress: status=${nodeAProgress.status}, bestScore=${nodeAProgress.bestScore}%, attempts=${nodeAProgress.attempts.length}\n`);

        console.log("=========================================");
        console.log("ALL QUIZ FEATURE TESTS PASSED!");
        console.log("=========================================");
    } catch (e) {
        console.error("\n❌ TEST FAILURE:");
        console.error(e.message);
    }
};

runQuizTests();
