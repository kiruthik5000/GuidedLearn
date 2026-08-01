import express from "express";
import authController from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/enroll", authenticateToken, authController.enroll);
router.post("/unenroll", authenticateToken, authController.unenroll);

export default router;

