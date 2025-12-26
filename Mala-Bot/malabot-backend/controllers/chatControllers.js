import axios from "axios";
import ChatLog from "../models/ChatLog.js"; //Import the model

export async function askModel(req, res) {
  try {
    // Check for the expected property name - support both "question" and "message"
    const userQuestion = req.body.question || req.body.message; // Optional: pass from frontend
    const userId = req.user?.id; // Get from verified token

    if (!userQuestion) {
      return res.status(400).json({ error: "No question provided" });
    }

    // Add malaria context to the question if not already present
    // Ensure the question has malaria context
    const malariaQuestion = userQuestion.toLowerCase().includes("malaria")
      ? userQuestion
      : `Query about malaria: ${userQuestion}`;

    // Forward to your FastAPI backend
    const response = await axios.post("http://localhost:8000/ask", {
      question: malariaQuestion,
    });

    const answer = response.data.answer || response.data.response;

    //Save to MongoDB with userId
    const log = await ChatLog.create({
      userId,
      message: userQuestion,
      response: answer,
    });

    console.log("Chat log saved:", ChatLog);

    // Return response to the client(frontend)
    res.json({
      answer: answer,
      sources: response.data.sources || [],
    });

    // const log = new ChatLog({
    //   userId: null, // or use the real userId if implemented
    //   message: userMessage,
    //   response: response,
    // });
    // await log.save();
    // console.log('Chat log saved:', log); // This will print in the terminal
  } catch (error) {
    console.error("Error communicating with FastAPI:", error.message);
    res.status(500).json({
      error: "Failed to get response from AI model",
      details: error.message,
    });
  }
}
