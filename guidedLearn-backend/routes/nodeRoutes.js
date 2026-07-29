import express from "express";
import nodeController from "../controllers/nodeController.js";

const router = express.Router();

router.get("/", nodeController.getNodes);
router.get("/:id", nodeController.getNodeById);
router.post("/", nodeController.createNode);

// Quiz endpoints
router.get("/:id/questions", nodeController.getQuestions);
router.post("/:id/questions", nodeController.createQuestion);
router.post("/:id/submit", nodeController.submitQuiz);

// SQL Test endpoints
router.get("/:id/sql-questions", nodeController.getSqlQuestions);
router.post("/:id/sql-questions", nodeController.createSqlQuestion);
router.post("/:id/submit-sql", nodeController.submitSqlTest);

export default router;
