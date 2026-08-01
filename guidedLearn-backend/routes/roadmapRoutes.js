import express from "express";
import roadmapController from "../controllers/roadmapController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", roadmapController.getRoadmaps);
router.get("/:id", roadmapController.getRoadmapById);
router.post("/", authenticateToken, roadmapController.createRoadmap);
router.post("/clear-and-seed", roadmapController.clearAndSeedDB);
router.delete("/:id", authenticateToken, roadmapController.deleteRoadmap);

export default router;

