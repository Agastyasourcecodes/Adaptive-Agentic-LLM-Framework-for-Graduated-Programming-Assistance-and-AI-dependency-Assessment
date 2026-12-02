import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema({
  content: { type: String, required: true },
  embedding: { type: [Number], required: true },
  embeddingModel: { type: String, required: true }
}, { _id: false });

const knowledgeDocumentSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, required: true, immutable: true },
  name: { type: String, required: true },
  format: { type: String, enum: ["pdf", "docx", "txt", "md", "markdown"], required: true },
  enabled: { type: Boolean, default: true },
  text: { type: String, required: true, select: false },
  chunks: { type: [chunkSchema], required: true, select: false }
}, { timestamps: true });

knowledgeDocumentSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("KnowledgeDocument", knowledgeDocumentSchema);
