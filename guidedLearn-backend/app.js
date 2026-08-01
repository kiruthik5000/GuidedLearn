import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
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
                if (line.trim().startsWith("#") || !line.includes("=")) return;
                const index = line.indexOf("=");
                const key = line.substring(0, index).trim();
                const value = line.substring(index + 1).trim().replace(/^['"]|['"]$/g, "");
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

// Configured CORS Middleware
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || origin === clientUrl || process.env.NODE_ENV !== "production") {
            callback(null, true);
        } else {
            callback(new Error("CORS policy blocked access from this origin."));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Origin", "X-Requested-With", "Content-Type", "Accept", "Authorization"]
}));

app.use(express.json());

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
