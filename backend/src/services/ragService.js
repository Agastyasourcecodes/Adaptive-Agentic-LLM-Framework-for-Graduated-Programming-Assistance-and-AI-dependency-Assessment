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
import { embedText } from "./embeddingService.js";

export const ATLAS_VECTOR_INDEX_NAME =
  process.env.ATLAS_VECTOR_INDEX_NAME || "teaching_notes_vector_index";

/**
 * Retrieve up to `limit` (max 3) relevant teaching-note chunks for the given
 * problem whose `minHintLevel` is at or below `hintLevel`.
 */
export async function retrieveTeachingNotes({
  problemId,
  problemText,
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

    const { embedding } = await embedText(queryParts.join("\n\n"), {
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

    const chunks = await TeachingNoteChunk.aggregate([
      {
        $vectorSearch: {
          index: ATLAS_VECTOR_INDEX_NAME,
          path: "embedding",
          queryVector: embedding,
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
    ]);

    return {
      chunks: Array.isArray(chunks) ? chunks.slice(0, safeLimit) : [],
      usedFallback: !chunks || chunks.length === 0,
      reason: !chunks || chunks.length === 0 ? "no matching chunks" : null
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
