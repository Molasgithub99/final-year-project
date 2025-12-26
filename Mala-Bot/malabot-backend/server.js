import express from "express";
import dotenv from "dotenv";
dotenv.config();

// console.log("JWT_SECRET:", JWT_SECRET);

import cors from "cors";
import multer from "multer"; // Import multer for handling file uploads
import mongoose from "mongoose"; 
import chatRoutes from "./routes/chat.js"; // Import chat routes
import voiceRoutes from "./routes/voice.js"; // Import voice routes
import authRoutes from "./routes/auth.js"; // Import auth routes
import faqRoutes from "./routes/faq.js"; // Import FAQ routes
// import { PORT, MONGO_URI } from "./config/config.js"; // Import config variables



const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use("/api/faq", faqRoutes); // Add FAQ routes
app.use('/api/voice', voiceRoutes);


// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Atlas connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));
  
// Add middleware to handle form-data for audio uploads(used in voice routes)
const upload = multer({ storage: multer.memoryStorage() });

// Routes
app.use("/api/chat", chatRoutes); // Add chat routes
app.use("/api/voice", voiceRoutes); // Add voice routes
app.use("/api/auth", authRoutes); // Add auth routes
// app.use("/api/faq", faqRoutes); // Add FAQ routes


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
