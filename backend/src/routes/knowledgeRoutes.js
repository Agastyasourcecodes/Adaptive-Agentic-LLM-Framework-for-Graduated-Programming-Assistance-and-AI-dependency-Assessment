import express from "express";
import mongoose from "mongoose";
import { extname } from "node:path";
import { Worker } from "node:worker_threads";
import { requireAuth } from "../middleware/auth.js";
import KnowledgeDocument from "../models/KnowledgeDocument.js";
import { chunkText } from "../services/chunkText.js";
import { embedText } from "../services/embeddingService.js";

const router = express.Router();
const metadata = "name format enabled createdAt updatedAt";
const formats = new Set(["pdf", "docx", "txt", "md", "markdown"]);
const processing = new Set();
const MAX_DOCUMENTS = 10;
const MAX_TEXT_CHARS = 12000;
const EMBEDDING_BATCH_SIZE = 4;
const uploadBody = express.raw({ type: "application/octet-stream", limit: "5mb", inflate: false });

router.use(requireAuth);
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

function extractText(data, format) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../services/knowledgeExtractionWorker.js", import.meta.url), {
      workerData: { data, format },
      resourceLimits: { maxOldGenerationSizeMb: 128 }
    });
    const timer = setTimeout(() => {
      resolve({ error: "Text extraction took too long. Try a smaller document." });
      void worker.terminate();
    }, 12000);
    worker.once("message", (result) => {
      clearTimeout(timer);
      resolve(result);
    });
    worker.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    worker.once("exit", () => {
      clearTimeout(timer);
      reject(new Error("Text extraction worker exited."));
    });
  });
}

function endpoint(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
}

router.get("/", endpoint(async (req, res) => {
  const documents = await KnowledgeDocument.find({ owner: req.user.id })
    .select(metadata).sort({ createdAt: -1 }).lean();
  res.json({ documents });
}));

router.post("/", uploadBody, endpoint(async (req, res) => {
  const owner = req.user.id;
  let name;
  try {
    name = decodeURIComponent(req.get("X-Document-Name") || "").trim().split(/[/\\]/).pop();
  } catch {
    return res.status(400).json({ error: "Invalid file name." });
  }
  const format = extname(name).slice(1).toLowerCase();
  if (!formats.has(format) || name.length > 200 || /[\x00-\x1f\x7f]/.test(name)) {
    return res.status(400).json({ error: "Choose a PDF, DOCX, TXT, or Markdown file with a valid name." });
  }
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(400).json({ error: "Choose a nonempty file to upload." });
  }
  if (processing.has(owner) || processing.size >= 3) {
    return res.status(429).json({ error: "Document processing is busy. Try again shortly." });
  }

  processing.add(owner);
  try {
    if (await KnowledgeDocument.countDocuments({ owner }) >= MAX_DOCUMENTS) {
      return res.status(409).json({ error: "Your Knowledge Base can hold 10 documents. Delete one to add another." });
    }
    const result = await extractText(req.body, format);
    if (result.error) return res.status(422).json({ error: result.error });
    const text = result.text.trim();
    if (!text) {
      return res.status(422).json({ error: "No text was found. Scanned PDFs need a searchable text layer." });
    }
    if (text.length > MAX_TEXT_CHARS) {
      return res.status(422).json({ error: "Use shorter notes with at most 12,000 extracted characters per file." });
    }

    const chunks = [];
    const pieces = chunkText(text);
    const signal = AbortSignal.timeout(45000);
    try {
      for (let start = 0; start < pieces.length; start += EMBEDDING_BATCH_SIZE) {
        const batch = await Promise.allSettled(pieces.slice(start, start + EMBEDDING_BATCH_SIZE).map(async (content) => {
          const { embedding, model, provider } = await embedText(content, { signal });
          return { content, embedding, embeddingModel: `${provider}:${model}` };
        }));
        for (const result of batch) {
          if (result.status === "rejected") throw result.reason;
          chunks.push(result.value);
        }
      }
    } catch {
      return res.status(503).json({ error: "The embedding service could not process your notes. Try again shortly." });
    }
    const saved = await KnowledgeDocument.create({ owner, name, format, text, chunks });
    const { _id, enabled, createdAt, updatedAt } = saved;
    res.status(201).json({ document: { _id, name, format, enabled, createdAt, updatedAt } });
  } finally {
    processing.delete(owner);
  }
}));

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ error: "Document not found." });
  }
  req.documentFilter = { _id: id, owner: req.user.id };
  next();
});

router.get("/:id", endpoint(async (req, res) => {
  const document = await KnowledgeDocument.findOne(req.documentFilter).select(`${metadata} +text`).lean();
  if (!document) return res.status(404).json({ error: "Document not found." });
  res.json({ document });
}));

router.patch("/:id", endpoint(async (req, res) => {
  const { enabled } = req.body || {};
  if (typeof enabled !== "boolean") {
    return res.status(400).json({ error: "Enabled must be true or false." });
  }
  const document = await KnowledgeDocument.findOneAndUpdate(req.documentFilter, { enabled }, { new: true })
    .select(metadata).lean();
  if (!document) return res.status(404).json({ error: "Document not found." });
  res.json({ document });
}));

router.delete("/:id", endpoint(async (req, res) => {
  const { deletedCount } = await KnowledgeDocument.deleteOne(req.documentFilter);
  if (!deletedCount) return res.status(404).json({ error: "Document not found." });
  res.status(204).end();
}));

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 413) return res.status(413).json({ error: "Choose a file no larger than 5 MB." });
  if (error.status === 415) return res.status(415).json({ error: "Compressed upload requests are unsupported." });
  console.error("[knowledge] Request failed", error.name);
  res.status(500).json({ error: "The Knowledge Base could not complete your request." });
});

export default router;
