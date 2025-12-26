import express from "express";
import { getAllFaqs } from "../controllers/faqController.js";

const router = express.Router();

// GET /api/faq
router.get("/", getAllFaqs);

export default router;
