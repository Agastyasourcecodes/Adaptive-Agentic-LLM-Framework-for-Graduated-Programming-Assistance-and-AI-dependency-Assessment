/**
 * llmRouter.js
 * ------------
 * Provider-agnostic text generation with automatic fallback to local Qwen.
 *
 *   requested provider ──► [ready?] ──► call API ──► ok ──► return
 *                              │             │
 *                              └── no ──────┴── error/quota/timeout ──► Qwen (Ollama)
 *
 * Providers:
 *   qwen    Local Ollama (always the fallback target)
 *   gemini  Google Gemini API  (GEMINI_API_KEY) - DEFAULT
 *   groq    Groq API           (GROQ_API_KEY)
 *
 * The router never throws for a cloud-provider problem — it falls back to
 * Qwen and reports what happened so the UI / trace can show it.
 * It only throws if Qwen itself is unreachable.
 */

const env = (k, d) => process.env[k] || d;
const ollamaBase = () => env("OLLAMA_BASE_URL", "http://127.0.0.1:11434");
const geminiBase = () => env("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta");
const groqBase = () => env("GROQ_BASE_URL", "https://api.groq.com/openai/v1");

class ProviderError extends Error {
  constructor(kind, message, status = null) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

/* ---------- cool-down after quota exhaustion ---------- */

const cooldownUntil = new Map();

function cooldownSeconds() {
  return Number(env("PROVIDER_COOLDOWN_SECONDS", 60));
}

function remainingCooldown(id) {
  const until = cooldownUntil.get(id) || 0;
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

/* ---------- helpers ---------- */

async function fetchWithTimeout(url, options, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);

  try {
    return await fetch(url, {
      ...options,
      signal: ctrl.signal
    });
  } catch (e) {
    if (e.name === "AbortError") {
      throw new ProviderError(
        "timeout",
        `Timed out after ${ms}ms`
      );
    }

    throw new ProviderError("network", e.message);
  } finally {
    clearTimeout(t);
  }
}

async function classifyHttpError(res) {
  const body = await res.text().catch(() => "");
  const lower = body.toLowerCase();

  const quotaWords = [
    "quota",
    "resource_exhausted",
    "rate limit",
    "rate_limit",
    "credits",
    "billing",
    "exhausted"
  ];

  if (
    res.status === 429 ||
    res.status === 402 ||
    quotaWords.some((w) => lower.includes(w))
  ) {
    return new ProviderError(
      "quota",
      `Quota/rate limit (${res.status})`,
      res.status
    );
  }

  if (res.status === 401 || res.status === 403) {
    return new ProviderError(
      "auth",
      `Authentication failed (${res.status})`,
      res.status
    );
  }

  if (res.status >= 500) {
    return new ProviderError(
      "server",
      `Provider error (${res.status})`,
      res.status
    );
  }

  return new ProviderError(
    "bad_request",
    `Request rejected (${res.status}): ${body.slice(0, 160)}`,
    res.status
  );
}

/* ---------- provider implementations ---------- */

const PROVIDERS = {
  /* =========================
     QWEN / OLLAMA
     ========================= */

  qwen: {
    id: "qwen",
    label: "Qwen (Local)",
    vendor: "Ollama",

    model: () =>
      env("OLLAMA_MODEL", "qwen2.5-coder:0.5b"),

    configured: () => true,

    async call(prompt) {
      const base = ollamaBase();

      const res = await fetchWithTimeout(
        `${base}/api/generate`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            model: PROVIDERS.qwen.model(),
            prompt,
            stream: false,

            options: {
              temperature: 0.2
            }
          })
        },

        Number(
          env("OLLAMA_TIMEOUT_MS", 120000)
        )
      );

      if (!res.ok) {
        throw await classifyHttpError(res);
      }

      const data = await res.json();

      return (data.response || "").trim();
    }
  },

  /* =========================
     GEMINI
     ========================= */

  gemini: {
    id: "gemini",
    label: "Gemini",
    vendor: "Google",

    model: () =>
      env("GEMINI_MODEL", "gemini-2.5-flash"),

    configured: () =>
      Boolean(env("GEMINI_API_KEY")),

    async call(prompt) {
      const base = geminiBase();

      const res = await fetchWithTimeout(
        `${base}/models/${PROVIDERS.gemini.model()}:generateContent`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env("GEMINI_API_KEY")
          },

          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: prompt
                  }
                ]
              }
            ],

            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 2048
            }
          })
        },

        Number(
          env("PROVIDER_TIMEOUT_MS", 30000)
        )
      );

      if (!res.ok) {
        throw await classifyHttpError(res);
      }

      const data = await res.json();

      const text = (
        data.candidates?.[0]?.content?.parts || []
      )
        .map((p) => p.text || "")
        .join("")
        .trim();

      if (!text) {
        throw new ProviderError(
          "empty",
          "Gemini returned no text (possibly blocked)"
        );
      }

      return text;
    }
  },

  /* =========================
     GROQ
     ========================= */

  groq: {
    id: "groq",
    label: "Groq",
    vendor: "Groq",

    model: () =>
      env("GROQ_MODEL", "llama-3.3-70b-versatile"),

    configured: () =>
      Boolean(env("GROQ_API_KEY")),

    async call(prompt) {
      const base = groqBase();

      const key = env("GROQ_API_KEY");

      const res = await fetchWithTimeout(
        `${base}/chat/completions`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`
          },

          body: JSON.stringify({
            model: PROVIDERS.groq.model(),

            messages: [
              {
                role: "user",
                content: prompt
              }
            ],

            temperature: 0.2,
            stream: false
          })
        },

        Number(
          env("PROVIDER_TIMEOUT_MS", 30000)
        )
      );

      if (!res.ok) {
        throw await classifyHttpError(res);
      }

      const data = await res.json();

      const text = (
        data.choices?.[0]?.message?.content || ""
      ).trim();

      if (!text) {
        throw new ProviderError(
          "empty",
          "Groq returned no text"
        );
      }

      return text;
    }
  }
};

/*
 * Default provider.
 *
 * NOTE:
 * Although the comment in the original code said Gemini was default,
 * the actual value was "qwen".
 *
 * Keeping Qwen as default here preserves the original behavior.
 */
export const DEFAULT_PROVIDER = "qwen";

/* ---------- public provider status ---------- */

/**
 * Public status of all providers.
 * Never includes API key material.
 */
export function listProviders() {
  return Object.values(PROVIDERS).map((p) => ({
    id: p.id,
    label: p.label,
    vendor: p.vendor,
    model: p.model(),
    configured: p.configured(),
    cooldownSeconds: remainingCooldown(p.id),
    isDefault: p.id === DEFAULT_PROVIDER
  }));
}

function streamingRequest(id, model, prompt) {
  const headers = { "Content-Type": "application/json" };
  if (id === "qwen") {
    return [`${ollamaBase()}/api/generate`, headers, {
      model, prompt, stream: true, options: { temperature: 0.2, num_predict: 4096 }
    }];
  }
  if (id === "gemini") {
    headers["x-goog-api-key"] = env("GEMINI_API_KEY");
    return [`${geminiBase()}/models/${model}:streamGenerateContent?alt=sse`, headers, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 4096 }
    }];
  }
  headers.Authorization = `Bearer ${env("GROQ_API_KEY")}`;
  return [`${groqBase()}/chat/completions`, headers, {
    model, messages: [{ role: "user", content: prompt }], temperature: 0.2, stream: true
  }];
}

async function* streamRecords(body, ndjson) {
  const decoder = new TextDecoder();
  const separator = ndjson ? /\r?\n/ : /\r?\n\r?\n/;
  let pending = "";
  for await (const chunk of body) {
    const frames = (pending + decoder.decode(chunk, { stream: true })).split(separator);
    pending = frames.pop();
    for (const frame of frames) yield frame;
    if (pending.length > 256000) throw new Error("Provider sent an oversized stream record.");
  }
  pending += decoder.decode();
  if (pending.trim()) yield pending;
}

// The lab calls providers directly. It never uses the mentor fallback or cooldown state.
export async function* streamProvider(id, prompt, signal) {
  const provider = PROVIDERS[id];
  if (!provider.configured()) throw new ProviderError("missing_key", "API key is not configured.");
  const timeoutMs = id === "qwen" ? Number(env("OLLAMA_TIMEOUT_MS", 120000)) : Number(env("PROVIDER_TIMEOUT_MS", 30000));
  const deadline = AbortSignal.timeout(timeoutMs);
  const [url, headers, body] = streamingRequest(id, provider.model(), prompt);
  let finished = false;
  try {
    const response = await fetch(url, {
      method: "POST", headers, body: JSON.stringify(body),
      signal: AbortSignal.any([signal, deadline])
    });
    if (!response.ok) {
      await response.body?.cancel();
      const message = response.status === 429 ? "Provider rate limit or quota reached."
        : [401, 403].includes(response.status) ? "Provider credentials were rejected."
          : `Provider returned HTTP ${response.status}.`;
      throw new ProviderError("http", message);
    }
    for await (const frame of streamRecords(response.body, id === "qwen")) {
      const payload = id === "qwen" ? frame.trim() : frame.split(/\r?\n/)
        .filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
      if (!payload) continue;
      if (payload === "[DONE]") break;
      const data = JSON.parse(payload);
      if (data.error) throw new ProviderError("upstream", "Provider reported a stream error.");
      const candidate = data.candidates?.[0];
      const choice = data.choices?.[0];
      const text = id === "qwen" ? data.response : id === "groq" ? choice?.delta?.content
        : candidate?.content?.parts?.filter((part) => !part.thought).map((part) => part.text || "").join("");
      if (text) yield text;
      const reason = id === "qwen" && data.done ? data.done_reason || "stop" : candidate?.finishReason || choice?.finish_reason;
      if (reason) {
        if (reason.toLowerCase() !== "stop") throw new ProviderError("incomplete", "Provider stopped before completing the solution.");
        finished = true;
        break;
      }
    }
    if (!finished) throw new ProviderError("incomplete", "The provider stream ended early.");
  } catch (error) {
    if (deadline.aborted) throw new ProviderError("timeout", "Generation timed out.");
    if (error instanceof ProviderError) throw error;
    throw new ProviderError("network", "Could not read the provider stream.");
  }
}

/* ---------- human-readable fallback reasons ---------- */

const REASON_TEXT = {
  missing_key: "API key not configured",
  cooldown: "recently exhausted — cooling down",
  quota: "quota exhausted / rate-limited",
  auth: "authentication failed (check API key)",
  server: "provider server error",
  timeout: "request timed out",
  network: "network error",
  empty: "empty response",
  bad_request: "request rejected"
};

/* ---------- main generation function ---------- */

/**
 * generate(prompt, requestedId)
 *
 * @returns {{
 *   text,
 *   provider,
 *   model,
 *   requested,
 *   fallback,
 *   fallbackReason,
 *   fallbackKind,
 *   latencyMs
 * }}
 */
export async function generate(
  prompt,
  requestedId = DEFAULT_PROVIDER
) {
  const requested = PROVIDERS[requestedId]
    ? requestedId
    : DEFAULT_PROVIDER;

  const started = Date.now();

  let fallbackReason = null;
  let fallbackKind = null;

  /* --------------------------------
     Cloud provider
     -------------------------------- */

  if (requested !== "qwen") {
    const p = PROVIDERS[requested];

    try {
      if (!p.configured()) {
        throw new ProviderError(
          "missing_key",
          "no key"
        );
      }

      if (remainingCooldown(requested) > 0) {
        throw new ProviderError(
          "cooldown",
          "cooling down"
        );
      }

      const text = await p.call(prompt);

      return {
        text,
        provider: requested,
        model: p.model(),
        requested,

        fallback: false,

        fallbackReason: null,
        fallbackKind: null,

        latencyMs: Date.now() - started
      };
    } catch (err) {
      const kind =
        err instanceof ProviderError
          ? err.kind
          : "network";

      /*
       * Put provider into cooldown after quota/auth
       * failures to avoid repeatedly hitting the API.
       */
      if (
        kind === "quota" ||
        kind === "auth"
      ) {
        cooldownUntil.set(
          requested,
          Date.now() +
            cooldownSeconds() * 1000
        );
      }

      fallbackKind = kind;

      fallbackReason =
        `${p.label}: ${
          REASON_TEXT[kind] ||
          err.message
        }`;

      console.warn(
        `[llmRouter] ${requested} failed (${kind}) → falling back to Qwen. ${err.message}`
      );
    }
  }

  /* --------------------------------
     Qwen fallback
     -------------------------------- */

  try {
    const q = PROVIDERS.qwen;

    const text = await q.call(prompt);

    return {
      text,

      provider: "qwen",
      model: q.model(),

      requested,

      fallback: requested !== "qwen",

      fallbackReason,
      fallbackKind,

      latencyMs: Date.now() - started
    };
  } catch (err) {
    const e = new Error(
      `Qwen (Ollama) is unreachable${
        fallbackReason
          ? ` and ${fallbackReason}`
          : ""
      }. Is "ollama serve" running with the configured model?`
    );

    e.cause = err;

    throw e;
  }
}

/* ---------- default export ---------- */

export default {
  generate,
  listProviders,
  DEFAULT_PROVIDER
};
