import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { listProviders, streamProvider } from "../services/llmRouter.js";

const router = express.Router();
const activeUsers = new Set();
const LANGUAGES = { javascript: "JavaScript", python: "Python", java: "Java", cpp: "C++" };
const METADATA = "---AACM_METADATA---";

function solutionFrom(text) {
  const marker = text.indexOf(METADATA);
  const code = (marker === -1 ? text : text.slice(0, marker)).trim()
    .replace(/^```[^\n]*\n/, "").replace(/\n```$/, "").trim();
  let metadata = {};
  if (marker !== -1) {
    const raw = text.slice(marker + METADATA.length).trim().replace(/^```[^\n]*\n/, "").replace(/\n```$/, "");
    try {
      const parsed = JSON.parse(raw);
      for (const key of ["approach", "time", "space", "tradeoffs"]) {
        if (typeof parsed?.[key] === "string") metadata[key] = parsed[key].trim().slice(0, 700);
      }
    } catch {
      // Keep the solution if the provider omits or misformats its estimates.
    }
  }
  return { code, metadata };
}

router.post("/generate", requireAuth, async (req, res) => {
  const { problem, language } = req.body || {};
  if (typeof problem !== "string" || !problem.trim() || problem.length > 12000 ||
      typeof language !== "string" || !Object.hasOwn(LANGUAGES, language)) {
    return res.status(400).json({ error: "Enter a coding problem up to 12,000 characters and choose a language." });
  }
  const user = req.user.id;
  if (activeUsers.has(user) || activeUsers.size >= 4) {
    return res.status(429).json({ error: "The lab is busy. Try again shortly." });
  }
  activeUsers.add(user);
  const controller = new AbortController();
  res.once("close", () => controller.abort());
  res.set({
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Cache-Control": "no-cache, no-store, no-transform",
    "X-Accel-Buffering": "no"
  });
  res.flushHeaders();
  const prompt = [
    `Solve the supplied coding problem in ${LANGUAGES[language]}. Write a complete, self-contained solution.`,
    "Include detailed inline comments explaining the algorithm, key invariants, tricky steps, and edge cases.",
    "Use standard libraries only. For Java, use a Main class when the problem calls for a complete executable.",
    "Start with source code only (no Markdown fences). After the code, write the following marker on its own line:",
    METADATA,
    'Then write one JSON object with string fields "approach", "time", "space", and "tradeoffs".',
    "Give Big-O time and auxiliary space with a brief justification and define the input sizes.",
    `Coding problem:\n${problem.trim()}`
  ].join("\n");

  function send(provider, type, payload) {
    if (!controller.signal.aborted) res.write(`${JSON.stringify({ provider, type, ...payload })}\n`);
  }

  try {
    await Promise.all(listProviders().map(async ({ id, model }) => {
      const start = performance.now();
      let text = "";
      send(id, "start", { model });
      try {
        for await (const chunk of streamProvider(id, prompt, controller.signal)) {
          if (text.length + chunk.length > 64000) throw new Error("Solution exceeded the output limit.");
          text += chunk;
          send(id, "delta", { text: chunk });
        }
        const solution = solutionFrom(text);
        if (!solution.code) throw new Error("The provider returned no code.");
        send(id, "done", { ...solution, elapsedMs: Math.round(performance.now() - start) });
      } catch (error) {
        send(id, "error", {
          ...solutionFrom(text), error: error.message, elapsedMs: Math.round(performance.now() - start)
        });
      }
    }));
  } finally {
    activeUsers.delete(user);
    if (!controller.signal.aborted) res.end();
  }
});

export default router;
