import express from "express";
import fs from "fs";
import path from "path";
import connectDB from "./config/db.js";

// Import Routes
import authRoutes from "./routes/authRoutes.js";
import nodeRoutes from "./routes/nodeRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import roadmapRoutes from "./routes/roadmapRoutes.js";

// Manual env loader to bypass dependency issues
const loadEnv = () => {
    try {
        const envPath = path.resolve(process.cwd(), ".env");
        if (fs.existsSync(envPath)) {
            const envContent = fs.readFileSync(envPath, "utf-8");
            envContent.split(/\r?\n/).forEach((line) => {
                // Ignore comments or empty lines
                if (line.trim().startsWith("#") || !line.includes("=")) return;
                const index = line.indexOf("=");
                const key = line.substring(0, index).trim();
                const value = line.substring(index + 1).trim().replace(/^['"]|['"]$/g, ""); // Strip quotes if any
                if (key && !process.env[key]) {
                    process.env[key] = value;
                }
            });
        }
    } catch (error) {
        console.warn("Manual .env loading failed: ", error.message);
    }
};

loadEnv();

const app = express();

// Middlewares
app.use(express.json());

// Manual CORS Middleware
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});

// Setup Routes
app.use("/api/auth", authRoutes);
app.use("/api/nodes", nodeRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/roadmaps", roadmapRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: "An internal server error occurred",
        error: err.message
    });
});

const PORT = process.env.PORT || 5000;

// Connect Database & Start Server
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
