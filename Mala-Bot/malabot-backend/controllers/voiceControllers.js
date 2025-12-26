import AudioMessage from "../models/AudioMessage.js";
import jwt from "jsonwebtoken";

export async function logVoiceInteraction(req, res) {
  try {
    const { transcript, response, userId } = req.body;
    
    // Extract userId from JWT token if not provided in body
    let actualUserId = userId;
    if (!actualUserId && req.headers.authorization) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        actualUserId = decoded.userId || decoded.id;
      } catch (jwtError) {
        console.log("JWT decode error:", jwtError.message);
        // Continue without userId - it's optional
      }
    }

    // Log the voice interaction for analytics
    const audioMessage = await AudioMessage.create({
      userId: actualUserId,
      transcript: transcript,
      response: response,
    });

    console.log("Voice interaction logged:", {
      id: audioMessage._id,
      userId: actualUserId,
      transcript: transcript.substring(0, 50) + "...",
      timestamp: audioMessage.createdAt
    });

    res.json({
      success: true,
      message: "Voice interaction logged",
      id: audioMessage._id
    });
    
  } catch (error) {
    console.error("Error logging voice interaction:", error);
    res.status(500).json({ 
      error: "Failed to log voice interaction",
      details: error.message 
    });
  }
}
