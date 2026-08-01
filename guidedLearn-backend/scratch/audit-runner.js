import fetch from "node-fetch";

const API_BASE = "http://localhost:5000/api";

async function runAudit() {
    console.log("=== GUIDEDLEARN FULLSTACK API AUDIT ===");
    try {
        const roadmapsRes = await fetch(`${API_BASE}/roadmaps`);
        console.log("Roadmaps Status:", roadmapsRes.status);
        const roadmaps = await roadmapsRes.json();
        console.log("Roadmaps Count:", roadmaps.length);
    } catch (err) {
        console.error("Audit Execution Error (Is server running?):", err.message);
    }
}

runAudit();
