const API_BASE = "http://localhost:5000/api";

const runSqlTests = async () => {
    console.log("=========================================");
    console.log("STARTING SQL FEATURE INTEGRATION TEST");
    console.log("=========================================\n");

    const testUser = {
        username: "sql_tester_" + Math.floor(Math.random() * 10000),
        email: `sql_tester_${Math.floor(Math.random() * 10000)}@guidedlearn.com`,
        password: "testpassword123"
    };

    let userId = null;
    const roadmapId = "sql-test-roadmap-" + Math.floor(Math.random() * 1000);
    const nodeSqlId = "node-sql-" + Math.floor(Math.random() * 10000);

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
                title: "SQL Test Roadmap",
                description: "Testing SQL features",
                category: "TEST"
            })
        });
        if (rmRes.status !== 201) throw new Error("Create roadmap failed");
        console.log(`✔ Created roadmap: ${roadmapId}\n`);

        // 3. Create Node with SQL_TEST type
        console.log("Test 3: Create SQL_TEST Node...");
        const nodeSql = await fetch(`${API_BASE}/nodes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: nodeSqlId,
                roadmapId,
                parentId: "",
                title: "SQL Node (Root)",
                description: "SQL query testing node",
                content: "# SQL Test\n\nWrite queries.",
                order: 1,
                passingScore: 50,
                contentType: "SQL_TEST"
            })
        });
        const nodeSqlData = await nodeSql.json();
        if (nodeSql.status !== 201) {
            throw new Error(`Create SQL node failed: Status ${nodeSql.status}, Response: ${JSON.stringify(nodeSqlData)}`);
        }
        console.log(`✔ Created SQL node: ${nodeSqlId}\n`);

        // 4. Create SQL Questions
        console.log("Test 4: Create SQL Questions...");
        const sqlQuestions = [
            { id: "q-sql-test-1", questionText: "Get all users.", correctQuery: "SELECT * FROM users;", points: 1 },
            { id: "q-sql-test-2", questionText: "Get user with id 1.", correctQuery: "SELECT * FROM users WHERE id = 1;", points: 1 }
        ];
        for (const q of sqlQuestions) {
            const qRes = await fetch(`${API_BASE}/nodes/${nodeSqlId}/sql-questions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(q)
            });
            if (qRes.status !== 201) throw new Error(`Create SQL question ${q.id} failed`);
        }
        console.log(`✔ Created ${sqlQuestions.length} SQL questions\n`);

        // 5. Fetch SQL Questions (verify correctQuery is stripped)
        console.log("Test 5: Fetch SQL Questions (correctQuery must be stripped)...");
        const fetchQRes = await fetch(`${API_BASE}/nodes/${nodeSqlId}/sql-questions`);
        const fetchedQuestions = await fetchQRes.json();
        if (fetchQRes.status !== 200) throw new Error("Fetch SQL questions failed");
        const hasCorrectQuery = fetchedQuestions.some(q => q.correctQuery !== undefined);
        if (hasCorrectQuery) throw new Error("SECURITY ISSUE: correctQuery was returned in GET!");
        console.log(`✔ Fetched ${fetchedQuestions.length} SQL questions, correctQuery properly stripped\n`);

        // 6. Submit SQL test with WRONG queries (should fail)
        console.log("Test 6: Submit SQL test with wrong queries (expect fail)...");
        const wrongRes = await fetch(`${API_BASE}/nodes/${nodeSqlId}/submit-sql`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId,
                answers: [
                    { questionId: "q-sql-test-1", answer: "SELECT email FROM users;" }, // wrong
                    { questionId: "q-sql-test-2", answer: "SELECT * FROM products;" }  // wrong
                ]
            })
        });
        const wrongData = await wrongRes.json();
        if (wrongRes.status !== 200) throw new Error("Submit SQL failed");
        if (wrongData.passed !== false) throw new Error("Should have FAILED with wrong queries");
        if (wrongData.score !== 0) throw new Error("Score should be 0");
        console.log(`✔ SQL test failed as expected: score=${wrongData.score}%, passed=${wrongData.passed}\n`);

        // 7. Submit SQL test with CORRECT queries (should pass)
        console.log("Test 7: Submit SQL test with correct queries (expect pass)...");
        const correctRes = await fetch(`${API_BASE}/nodes/${nodeSqlId}/submit-sql`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId,
                answers: [
                    { questionId: "q-sql-test-1", answer: "  select * from users;  " },  // correct (formatting and casing ignored)
                    { questionId: "q-sql-test-2", answer: "SELECT * FROM users WHERE id = 1" }   // correct (casing and trailing semicolon ignored)
                ]
            })
        });
        const correctData = await correctRes.json();
        if (correctRes.status !== 200) throw new Error("Submit SQL failed");
        if (correctData.passed !== true) throw new Error("Should have PASSED with correct queries");
        if (correctData.score !== 100) throw new Error(`Score should be 100, got ${correctData.score}`);
        console.log(`✔ SQL test passed: score=${correctData.score}%, passed=${correctData.passed}, bestScore=${correctData.bestScore}%\n`);

        console.log("=========================================");
        console.log("ALL SQL FEATURE TESTS PASSED!");
        console.log("=========================================");
    } catch (e) {
        console.error("\n❌ TEST FAILURE:");
        console.error(e.message);
    }
};

runSqlTests();
