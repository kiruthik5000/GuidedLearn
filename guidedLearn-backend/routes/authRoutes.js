import express from "express";
import authController from "../controllers/authController.js";

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/enroll", authController.enroll);
router.post("/unenroll", authController.unenroll);

export default router;
