import mongoose from "mongoose";

const audioMessageSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  audioBuffer: { type: Buffer }, // optional if you're storing in DB
  transcript:  { type: String },
  response:    { type: String },
  createdAt:   { type: Date, default: Date.now },
});

export default mongoose.model("AudioMessage", audioMessageSchema);
