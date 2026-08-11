import express from "express";
import nodeController from "../controllers/nodeController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", nodeController.getNodes);
router.get("/:id", nodeController.getNodeById);
router.post("/", authenticateToken, nodeController.createNode);

// Quiz endpoints
router.get("/:id/questions", nodeController.getQuestions);
router.post("/:id/questions", authenticateToken, nodeController.createQuestion);
router.post("/:id/submit", authenticateToken, nodeController.submitQuiz);

// SQL Test endpoints
router.get("/:id/sql-questions", nodeController.getSqlQuestions);
router.post("/:id/sql-questions", authenticateToken, nodeController.createSqlQuestion);
router.post("/:id/evaluate-sql", nodeController.evaluateSingleSql);
router.post("/:id/submit-sql", authenticateToken, nodeController.submitSqlTest);

export default router;

