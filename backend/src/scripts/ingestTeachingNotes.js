import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import TeachingNoteChunk from "../models/TeachingNoteChunk.js";
import { TEACHING_NOTES } from "../data/teachingNotes.js";
import { embedText, EMBEDDING_DIMENSIONS } from "../services/embeddingService.js";

/**
 * Split long teaching notes into overlapping character chunks while keeping
 * short notes intact as a single chunk.
 */
function chunkText(text, maxChars = 700, overlap = 100) {
  const clean = text.trim();
  if (clean.length <= maxChars) return [clean];

  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + maxChars);
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

async function run() {
  const reset = process.argv.includes("--reset");
  await connectDB();

  if (reset) {
    const { deletedCount } = await TeachingNoteChunk.deleteMany({});
    console.log(`[ingest] Cleared ${deletedCount} existing teaching note chunk(s).`);
  }

  let upserted = 0;
  let failed = 0;

  for (const note of TEACHING_NOTES) {
    const pieces = chunkText(note.content);
    for (let i = 0; i < pieces.length; i++) {
      const content = pieces[i];
      const textToEmbed = `${note.problemId} (L${note.minHintLevel}+) — ${note.title}\n${content}`;

      try {
        const { embedding, model, provider } = await embedText(textToEmbed, {
          taskType: "RETRIEVAL_DOCUMENT"
        });

        await TeachingNoteChunk.findOneAndUpdate(
          { source: note.source, chunkIndex: i },
          {
            problemId: note.problemId,
            minHintLevel: note.minHintLevel,
            source: note.source,
            chunkIndex: i,
            title: note.title,
            content,
            embedding,
            embeddingModel: `${provider}:${model}`
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        upserted += 1;
        console.log(
          `[ingest] Stored ${note.problemId} L${note.minHintLevel}+ (${note.source}#${i}) [${provider}:${model}, ${embedding.length}d]`
        );
      } catch (err) {
        failed += 1;
        console.error(`[ingest] Failed ${note.source}#${i}:`, err.message);
      }
    }
  }

  console.log(
    `[ingest] Done. Upserted=${upserted}, Failed=${failed}, TargetDimensions=${EMBEDDING_DIMENSIONS}`
  );
  await mongoose.disconnect();
  process.exit(failed > 0 && upserted === 0 ? 1 : 0);
}

run().catch((err) => {
  console.error("[ingest] Fatal error:", err);
  process.exit(1);
});
