import express from "express";
import dotenv from "dotenv";
import evalRoutes from "./routes/evalRoutes.js";

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());

// CORS Middleware
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});

// Routes
app.use("/api/evaluate", evalRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK", service: "Evaluation Service" });
});

export default app;
