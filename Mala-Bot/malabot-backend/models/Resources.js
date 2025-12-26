import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String },
  url:         { type: String, required: true },
  category:    { type: String },
});

export default mongoose.model("Resource", resourceSchema);
