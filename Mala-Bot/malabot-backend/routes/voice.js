import { Router } from "express";
import { logVoiceInteraction } from "../controllers/voiceControllers.js";
import { authenticateUser } from "../middleware/authMiddleware.js"; // Add authentication middleware


const router = Router();

// Optional: Keep this route for logging voice interactions
router.post("/log", authenticateUser, logVoiceInteraction);


export default router;
