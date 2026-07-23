import mongoose from "mongoose";

const schema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  mimeType: { type: String, required: true },
  chunks: { type: Number, default: 0 },
  collectionName: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model("KnowledgeDocument", schema);
