import express from "express";
import roadmapController from "../controllers/roadmapController.js";

const router = express.Router();

router.get("/", roadmapController.getRoadmaps);
router.get("/:id", roadmapController.getRoadmapById);
router.post("/", roadmapController.createRoadmap);
router.post("/clear-and-seed", roadmapController.clearAndSeedDB);
router.delete("/:id", roadmapController.deleteRoadmap);

export default router;
