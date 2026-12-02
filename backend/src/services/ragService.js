/**
 * ragService.js
 * -------------
 * Retrieves curated teaching-note chunks via MongoDB Atlas Vector Search
 * ($vectorSearch), filtered by problemId and minHintLevel <= selectedHintLevel.
 * Always fails soft: if the Atlas index is missing, embeddings fail, or zero
 * results come back, it returns an empty list so the mentor falls back to its
 * standard prompt.
 */
import TeachingNoteChunk from "../models/TeachingNoteChunk.js";
import KnowledgeDocument from "../models/KnowledgeDocument.js";
import { embedText } from "./embeddingService.js";

export const ATLAS_VECTOR_INDEX_NAME =
  process.env.ATLAS_VECTOR_INDEX_NAME || "teaching_notes_vector_index";

const PERSONAL_NOTE_LEVEL = 6;

function cosineSimilarity(first, second) {
  let dot = 0;
  let firstNorm = 0;
  let secondNorm = 0;
  for (let i = 0; i < first.length; i++) {
    dot += first[i] * second[i];
    firstNorm += first[i] ** 2;
    secondNorm += second[i] ** 2;
  }
  return dot / Math.sqrt(firstNorm * secondNorm);
}

async function retrievePersonalNote(studentId, { embedding, provider, model }) {
  // Owner and enabled state are read from MongoDB on each lookup. This bounded
  // library shares the RAG query vector and needs no additional Atlas index.
  const documents = await KnowledgeDocument.find({ owner: studentId, enabled: true })
    .select("+chunks").sort({ createdAt: -1 }).limit(10).lean();
  let best = null;
  let bestScore = 0.5;
  for (const document of documents) {
    for (const chunk of document.chunks) {
      if (chunk.embeddingModel !== `${provider}:${model}` || chunk.embedding.length !== embedding.length) continue;
      const score = cosineSimilarity(embedding, chunk.embedding);
      if (score > bestScore) {
        bestScore = score;
        best = { minHintLevel: PERSONAL_NOTE_LEVEL, content: chunk.content, personal: true };
      }
    }
  }
  return best;
}

/**
 * Retrieve up to `limit` (max 3) relevant teaching-note chunks for the given
 * problem whose `minHintLevel` is at or below `hintLevel`.
 */
export async function retrieveTeachingNotes({
  problemId,
  problemText,
  studentId,
  code = "",
  hintLevel,
  limit = 3
}) {
  const safeLimit = Math.min(3, Math.max(1, Number(limit) || 3));
  const safeLevel = Math.min(6, Math.max(1, Number(hintLevel) || 1));

  try {
    const queryParts = [
      `Problem (${problemId || "general"}): ${(problemText || "").slice(0, 600)}`,
      code ? `Student attempt:\n${code.slice(0, 400)}` : ""
    ].filter(Boolean);

    const query = await embedText(queryParts.join("\n\n"), {
      taskType: "RETRIEVAL_QUERY"
    });

    const filter =
      problemId && problemId !== "general"
        ? {
            $and: [
              { problemId: { $in: [problemId, "general"] } },
              { minHintLevel: { $lte: safeLevel } }
            ]
          }
        : { minHintLevel: { $lte: safeLevel } };

    const curatedSearch = TeachingNoteChunk.aggregate([
      {
        $vectorSearch: {
          index: ATLAS_VECTOR_INDEX_NAME,
          path: "embedding",
          queryVector: query.embedding,
          numCandidates: Math.max(safeLimit * 12, 36),
          limit: safeLimit,
          filter
        }
      },
      {
        $project: {
          _id: 0,
          problemId: 1,
          minHintLevel: 1,
          source: 1,
          title: 1,
          content: 1,
          score: { $meta: "vectorSearchScore" }
        }
      }
    ]).exec().catch(() => {
      console.warn("[rag] Curated vector search unavailable.");
      return [];
    });
    // An arbitrary upload can contain a full solution. Raw uploads are
    // eligible only at L6, after the controller has selected the level.
    const personalSearch = studentId && safeLevel === PERSONAL_NOTE_LEVEL
      ? retrievePersonalNote(studentId, query).catch(() => {
        console.warn("[rag] Personal vector search unavailable.");
        return null;
      })
      : null;
    const [curated, personal] = await Promise.all([curatedSearch, personalSearch]);
    const chunks = personal ? [personal, ...curated].slice(0, safeLimit) : curated;

    return {
      chunks,
      usedFallback: chunks.length === 0,
      reason: chunks.length === 0 ? "no matching chunks" : null
    };
  } catch (err) {
    console.warn(`[rag] Vector retrieval failed (${err.message}); falling back to base prompt.`);
    return {
      chunks: [],
      usedFallback: true,
      reason: err.message
    };
  }
}

export default { retrieveTeachingNotes, ATLAS_VECTOR_INDEX_NAME };
