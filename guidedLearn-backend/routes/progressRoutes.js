import express from "express";
import progressController from "../controllers/prgressController.js";

const router = express.Router();

router.post("/mark", progressController.markProgress);
router.get("/user/:userId", progressController.getProgress);

export default router;
