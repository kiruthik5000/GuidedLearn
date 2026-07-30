import express from "express";
import SqlController from "../controllers/SqlController.js";

const router = express.Router();

// POST /api/evaluate/sql
router.post("/sql", SqlController.evaluateSqlQuery);

export default router;
