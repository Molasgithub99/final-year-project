import express from "express";
import { register, login, sendPasswordResetEmail, resetPassword } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post('/forgot-password', sendPasswordResetEmail);
router.post('/reset-password', resetPassword);

export default router;
