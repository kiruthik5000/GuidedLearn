import express from "express";
import progressController from "../controllers/progressController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/mark", authenticateToken, progressController.markProgress);
router.get("/user/:userId", progressController.getProgress);

export default router;

