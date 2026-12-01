/**
 * embeddingService.js
 * -------------------
 * Generates fixed-dimension vector embeddings for RAG ingestion and query-time
 * retrieval. Supports Google Gemini embeddings (with outputDimensionality) and
 * local Ollama embeddings, with automatic fallback and strict timeouts.
 */

const env = (k, d) => process.env[k] || d;

export const EMBEDDING_DIMENSIONS = Number(env("EMBEDDING_DIMENSIONS", 768));

async function fetchWithTimeout(url, options, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function embedWithGemini(text, taskType = "RETRIEVAL_DOCUMENT") {
  const apiKey = env("GEMINI_API_KEY", "");
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = env("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001");
  const base = env("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta");
  const timeoutMs = Number(env("EMBEDDING_TIMEOUT_MS", 15000));

  const res = await fetchWithTimeout(
    `${base}/models/${model}:embedContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        model: `models/${model}`,
        content: { parts: [{ text }] },
        taskType,
        outputDimensionality: EMBEDDING_DIMENSIONS
      })
    },
    timeoutMs
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini embedding failed (${res.status}): ${body.slice(0, 160)}`);
  }

  const data = await res.json();
  const values = data?.embedding?.values;
  if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Unexpected Gemini embedding length: got ${values?.length ?? 0}, expected ${EMBEDDING_DIMENSIONS}`
    );
  }

  return { embedding: values, model, provider: "gemini" };
}

async function embedWithOllama(text) {
  const base = env("OLLAMA_BASE_URL", "http://127.0.0.1:11434");
  const model = env("OLLAMA_EMBEDDING_MODEL", "nomic-embed-text");
  const timeoutMs = Number(env("EMBEDDING_TIMEOUT_MS", 15000));

  const res = await fetchWithTimeout(
    `${base}/api/embed`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: text })
    },
    timeoutMs
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Ollama embedding failed (${res.status}): ${body.slice(0, 160)}`);
  }

  const data = await res.json();
  const values = data?.embeddings?.[0] || data?.embedding;
  if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Unexpected Ollama embedding length: got ${values?.length ?? 0}, expected ${EMBEDDING_DIMENSIONS}`
    );
  }

  return { embedding: values, model, provider: "ollama" };
}

/**
 * Generate a 768-dim (configurable) embedding vector for `text`.
 * @param {string} text
 * @param {{ taskType?: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" }} opts
 */
export async function embedText(text, { taskType = "RETRIEVAL_DOCUMENT" } = {}) {
  const cleaned = (text || "").trim();
  if (!cleaned) throw new Error("Cannot embed empty text");

  const preferred = env("EMBEDDING_PROVIDER", env("GEMINI_API_KEY", "") ? "gemini" : "ollama");

  if (preferred === "gemini") {
    try {
      return await embedWithGemini(cleaned, taskType);
    } catch (geminiErr) {
      try {
        return await embedWithOllama(cleaned);
      } catch (ollamaErr) {
        throw new Error(`${geminiErr.message}; Ollama fallback also failed: ${ollamaErr.message}`);
      }
    }
  }

  try {
    return await embedWithOllama(cleaned);
  } catch (ollamaErr) {
    if (env("GEMINI_API_KEY", "")) {
      return await embedWithGemini(cleaned, taskType);
    }
    throw ollamaErr;
  }
}

export default { embedText, EMBEDDING_DIMENSIONS };
