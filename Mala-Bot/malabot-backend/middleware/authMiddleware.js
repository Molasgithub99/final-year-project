// middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/config.js"; 

export function authenticateUser(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // This should include userId (_id) if you encoded it during login
    next();
  } catch (err) {
    console.error("JWT Error:", err.message); // Add this for debugging
    return res.status(401).json({ error: "Invalid token" });
  }
}


