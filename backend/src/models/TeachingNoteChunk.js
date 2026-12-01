import mongoose from "mongoose";

/**
 * Curated teaching note chunk stored for MongoDB Atlas Vector Search RAG.
 * Each chunk carries problemId, minHintLevel (1..6), and source metadata so
 * retrieval strictly respects the student's current hint ceiling.
 */
const teachingNoteChunkSchema = new mongoose.Schema(
  {
    problemId: { type: String, required: true, trim: true, lowercase: true, index: true },
    minHintLevel: { type: Number, required: true, min: 1, max: 6, index: true },
    source: { type: String, required: true, trim: true },
    chunkIndex: { type: Number, required: true, default: 0 },
    title: { type: String, default: "" },
    content: { type: String, required: true },
    embedding: { type: [Number], required: true },
    embeddingModel: { type: String, default: "" }
  },
  { timestamps: true }
);

teachingNoteChunkSchema.index({ source: 1, chunkIndex: 1 }, { unique: true });
teachingNoteChunkSchema.index({ problemId: 1, minHintLevel: 1 });

export default mongoose.model("TeachingNoteChunk", teachingNoteChunkSchema);
