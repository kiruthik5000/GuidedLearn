const run = async () => {
    try {
        const response = await fetch("http://localhost:5000/api/roadmaps/frontend-master");
        const status = response.status;
        let data;
        try {
            data = await response.json();
        } catch (e) {
            data = await response.text();
        }
        console.log("Response:", status, data);
    } catch (error) {
        console.error("Connection error:", error.message);
    }
};

run();
