import express from "express";
import nodeController from "../controllers/nodeController.js";

const router = express.Router();

router.get("/", nodeController.getNodes);
router.get("/:id", nodeController.getNodeById);
router.post("/", nodeController.createNode);

export default router;
