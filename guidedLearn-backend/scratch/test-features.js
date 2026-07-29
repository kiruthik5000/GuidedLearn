const API_BASE = "http://localhost:5000/api";

const runTests = async () => {
    console.log("=========================================");
    console.log("STARTING GUIDEDLEARN INTEGRATION TEST");
    console.log("=========================================\n");

    const testUser = {
        username: "test_dev_" + Math.floor(Math.random() * 10000),
        email: `test_dev_${Math.floor(Math.random() * 10000)}@guidedlearn.com`,
        password: "testpassword123"
    };

    let userId = null;
    let roadmapId = "test-roadmap-" + Math.floor(Math.random() * 1000);
    let nodeId = null;

    try {
        // Feature 1: Register User
        console.log("Testing Feature 1: User Registration...");
        const registerRes = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(testUser)
        });
        const registerData = await registerRes.json();
        if (registerRes.status !== 201) {
            throw new Error(`Register failed with status ${registerRes.status}: ${JSON.stringify(registerData)}`);
        }
        userId = registerData.user._id;
        console.log(`✔ Success: Registered user. ID: ${userId}\n`);

        // Feature 2: Login User
        console.log("Testing Feature 2: User Login...");
        const loginRes = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usernameOrEmail: testUser.username,
                password: testUser.password
            })
        });
        const loginData = await loginRes.json();
        if (loginRes.status !== 200) {
            throw new Error(`Login failed with status ${loginRes.status}: ${JSON.stringify(loginData)}`);
        }
        console.log(`✔ Success: Logged in successfully. Welcome ${loginData.user.username}!\n`);

        // Feature 3: Create Roadmap
        console.log("Testing Feature 3: Create Roadmap...");
        const createRoadmapRes = await fetch(`${API_BASE}/roadmaps`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: roadmapId,
                title: "Test Engineering Career Pathway",
                slug: "test-career-path",
                description: "Integrative test roadmap validation.",
                category: "BACKEND"
            })
        });
        const roadmapData = await createRoadmapRes.json();
        if (createRoadmapRes.status !== 201) {
            throw new Error(`Create roadmap failed with status ${createRoadmapRes.status}`);
        }
        console.log(`✔ Success: Created Roadmap: ${roadmapData.title} (${roadmapData.id})\n`);

        // Feature 4: Get All Roadmaps
        console.log("Testing Feature 4: Get All Roadmaps...");
        const getRoadmapsRes = await fetch(`${API_BASE}/roadmaps`);
        const roadmaps = await getRoadmapsRes.json();
        if (getRoadmapsRes.status !== 200 || !Array.isArray(roadmaps)) {
            throw new Error(`Get roadmaps failed with status ${getRoadmapsRes.status}`);
        }
        console.log(`✔ Success: Fetched ${roadmaps.length} roadmaps.\n`);

        // Feature 5: Get Roadmap by ID
        console.log(`Testing Feature 5: Fetch Roadmap by ID (${roadmapId})...`);
        const getRoadmapByIdRes = await fetch(`${API_BASE}/roadmaps/${roadmapId}`);
        const roadmapDetail = await getRoadmapByIdRes.json();
        if (getRoadmapByIdRes.status !== 200 || roadmapDetail.id !== roadmapId) {
            throw new Error(`Fetch roadmap by ID failed with status ${getRoadmapByIdRes.status}`);
        }
        console.log(`✔ Success: Roadmap Title: "${roadmapDetail.title}"\n`);

        // Feature 6: Create Node
        console.log("Testing Feature 6: Create Node...");
        const createNodeRes = await fetch(`${API_BASE}/nodes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: "test-node-1",
                roadmapId: roadmapId,
                parentId: "",
                title: "Learn QA Automation Basics",
                description: "Introduction to automated testing suites.",
                order: 1,
                isOptional: false
            })
        });
        const nodeData = await createNodeRes.json();
        if (createNodeRes.status !== 201) {
            throw new Error(`Create Node failed with status ${createNodeRes.status}: ${JSON.stringify(nodeData)}`);
        }
        nodeId = nodeData._id;
        console.log(`✔ Success: Created Node "${nodeData.title}" with DB _id: ${nodeId}\n`);

        // Feature 7: Fetch Nodes by Roadmap ID
        console.log(`Testing Feature 7: Fetch Nodes for roadmap ${roadmapId}...`);
        const getNodesRes = await fetch(`${API_BASE}/nodes?roadmapId=${roadmapId}`);
        const nodesList = await getNodesRes.json();
        if (getNodesRes.status !== 200 || !Array.isArray(nodesList)) {
            throw new Error(`Fetch nodes failed with status ${getNodesRes.status}`);
        }
        console.log(`✔ Success: Fetched ${nodesList.length} nodes associated with roadmap.\n`);

        // Feature 8: Mark User Progress
        console.log("Testing Feature 8: Mark User Progress...");
        const markProgressRes = await fetch(`${API_BASE}/progress/mark`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: userId,
                nodeId: nodeId,
                resourceId: "60d5ec49f13d8d3480000099", // mock resourceId
                status: "DONE"
            })
        });
        const progressData = await markProgressRes.json();
        if (markProgressRes.status !== 200) {
            throw new Error(`Mark progress failed with status ${markProgressRes.status}: ${JSON.stringify(progressData)}`);
        }
        console.log(`✔ Success: Progress marked. Status: ${progressData.progress.status}\n`);

        // Feature 9: Get User Progress
        console.log(`Testing Feature 9: Fetch Progress for User ID ${userId}...`);
        const getProgressRes = await fetch(`${API_BASE}/progress/user/${userId}`);
        const progressList = await getProgressRes.json();
        if (getProgressRes.status !== 200 || !Array.isArray(progressList)) {
            throw new Error(`Fetch progress list failed with status ${getProgressRes.status}`);
        }
        console.log(`✔ Success: Found ${progressList.length} progress tracking documents.\n`);

        // Feature 10: Enroll & Unenroll from Roadmap
        console.log(`Testing Feature 10: Enroll user in roadmap (${roadmapId})...`);
        const enrollRes = await fetch(`${API_BASE}/auth/enroll`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, roadmapId })
        });
        
        if (enrollRes.status !== 200) {
            const errText = await enrollRes.text();
            throw new Error(`Enroll failed with status ${enrollRes.status}: ${errText}`);
        }
        
        const enrollData = await enrollRes.json();
        console.log("✔ Success: Enrolled user in roadmap.\n");

        console.log(`Testing Feature 11: Unenroll user from roadmap (${roadmapId})...`);
        const unenrollRes = await fetch(`${API_BASE}/auth/unenroll`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, roadmapId })
        });
        const unenrollData = await unenrollRes.json();
        if (unenrollRes.status !== 200 || unenrollData.enrolledRoadmaps.includes(roadmapId)) {
            throw new Error(`Unenroll failed: ${JSON.stringify(unenrollData)}`);
        }
        console.log("✔ Success: Unenrolled user from roadmap.");

        // Verify progress is reset/deleted
        console.log("Verifying user progress has been reset...");
        const progressCheckRes = await fetch(`${API_BASE}/progress/user/${userId}`);
        const progressCheckList = await progressCheckRes.json();
        const hasProgress = progressCheckList.some(p => p.nodeId === nodeId);
        if (hasProgress) {
            throw new Error("Progress reset failed: progress record still exists after unenroll!");
        }
        console.log("✔ Success: Progress deleted on unenroll.\n");

        console.log("=========================================");
        console.log("ALL FEATURES PASSED API INTEGRATION TESTS!");
        console.log("=========================================");
    } catch (e) {
        console.error("\n❌ TEST FAILURE:");
        console.error(e.message);
    }
};

runTests();
