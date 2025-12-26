import mongoose from "mongoose";

const chatLogSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
  message:   { type: String, required: true },
  response:  { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("ChatLog", chatLogSchema);
