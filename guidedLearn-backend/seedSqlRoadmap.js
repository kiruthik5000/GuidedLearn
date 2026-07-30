import fs from "fs";
import path from "path";
import connectDB from "./config/db.js";
import Roadmap from "./models/roadmap.js";
import Node from "./models/node.js";
import sqlQuestion from "./models/sqlQuestion.js";

// Manual env loader
try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, "utf-8");
        envContent.split(/\r?\n/).forEach((line) => {
            if (line.trim().startsWith("#") || !line.includes("=")) return;
            const index = line.indexOf("=");
            const key = line.substring(0, index).trim();
            const value = line.substring(index + 1).trim().replace(/^['"]|['"]$/g, "");
            if (key && !process.env[key]) {
                process.env[key] = value;
            }
        });
    }
} catch (e) {
    console.warn("Manual .env load skipped");
}

process.env.MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/guidedlearn";

const seedSqlRoadmap = async () => {
    try {
        await connectDB();

        const roadmapId = "sql-roadmap";
        const nodeId = "sql-node-1";
        const questionId = "sql-q-1";

        // Remove existing SQL roadmap data if any
        await Roadmap.deleteMany({ id: roadmapId });
        await Node.deleteMany({ roadmapId: roadmapId });
        await sqlQuestion.deleteMany({ nodeId: nodeId });

        // 1. Create SQL Roadmap
        const roadmap = new Roadmap({
            id: roadmapId,
            title: "SQL Query Mastery Roadmap",
            slug: "sql-roadmap",
            description: "Dedicated single-node SQL evaluation roadmap executing live SQLite queries.",
            category: "Database & SQL"
        });
        await roadmap.save();
        console.log("SQL Roadmap created successfully.");

        // 2. Create Single SQL Node
        const node = new Node({
            id: nodeId,
            roadmapId: roadmapId,
            parentId: "",
            title: "1. Live SQL Query Evaluation Test",
            description: "Test your SQL querying skills with real-time database snapshot evaluation.",
            order: 1,
            isOptional: false,
            contentType: "SQL_TEST",
            passingScore: 100,
            content: `# Live SQL Query Evaluation Test\n\nWrite and run SQL queries against the isolated **employees** snapshot database.\n\n### Available Database Tables\n- **departments** (\`department_id\`, \`name\`, \`location\`, \`budget\`)\n- **employees** (\`employee_id\`, \`first_name\`, \`last_name\`, \`email\`, \`hire_date\`, \`salary\`, \`department_id\`)\n- **projects** (\`project_id\`, \`name\`, \`department_id\`, \`budget\`, \`status\`)\n- **employee_projects** (\`employee_id\`, \`project_id\`, \`role\`, \`hours_allocated\`)\n- **performance_reviews** (\`review_id\`, \`employee_id\`, \`review_date\`, \`rating\`, \`comments\`)`
        });
        await node.save();
        console.log("SQL Node created successfully.");

        // 3. Create Single Question Code
        const question = new sqlQuestion({
            id: questionId,
            nodeId: nodeId,
            questionText: "Write a SQL query to retrieve the name and location of all departments from the departments table.",
            questionType: "EASY",
            correctQuery: "SELECT name, location FROM departments;",
            snapshots: ["test_v1.db"],
            points: 1
        });
        await question.save();
        console.log("Single SQL Question created successfully.");

        console.log("SQL Roadmap Seeding Completed Successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding error:", error);
        process.exit(1);
    }
};

seedSqlRoadmap();
