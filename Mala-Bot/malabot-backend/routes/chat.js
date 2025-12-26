import { Router } from "express";
import { askModel } from "../controllers/chatControllers.js";
import { getUserHistory } from "../controllers/chatHistoryController.js"; // Import the new controller
import { authenticateUser } from "../middleware/authMiddleware.js";


const router = Router();

router.post("/", authenticateUser, askModel);
router.get("/history/:userId", authenticateUser, getUserHistory); // Protected route for chat history


export default router;
