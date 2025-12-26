import Faq from "../models/FAQ.js";

// @route   GET /api/faq
export const getAllFaqs = async (req, res) => {
  try {
    const faqs = await Faq.find();
    res.status(200).json(faqs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
