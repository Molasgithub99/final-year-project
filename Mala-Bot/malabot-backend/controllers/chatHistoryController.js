import ChatLog from "../models/ChatLog.js";

export async function getUserHistory(req, res) {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const history = await ChatLog.find({ userId }).sort({ createdAt: 1 }); // Sort oldest to newest
    res.json(history);
  } catch (error) {
    console.error("Error fetching chat history:", error.message);
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
}
