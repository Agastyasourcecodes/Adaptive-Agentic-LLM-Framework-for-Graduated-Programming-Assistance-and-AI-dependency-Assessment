import express from "express";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const activeUsers = new Set();
const MAX_OUTPUT = 12000;
const validLanguage = /^[a-z0-9][a-z0-9+._#-]{0,63}$/i;
const validVersion = /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/;

router.use(requireAuth);

async function piston(path, body) {
  const base = process.env.PISTON_API_URL.replace(/\/+$/, "");
  const token = process.env.PISTON_API_TOKEN;
  const response = await fetch(`${base}/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(body ? 20000 : 5000)
  });
  if (!response.ok) throw new Error(`Piston returned ${response.status}`);
  return response.json();
}

router.get("/languages", async (req, res) => {
  if (!process.env.PISTON_API_URL) {
    return res.json({ languages: [], message: "Other languages require a configured execution service." });
  }
  try {
    const runtimes = await piston("runtimes");
    const languages = runtimes
      .filter(({ language, version }) => validLanguage.test(language) && validVersion.test(version))
      .map(({ language, version }) => ({ language, version }));
    const unique = [...new Map(languages.map((item) => [`${item.language}:${item.version}`, item])).values()];
    res.json({ languages: unique, message: unique.length ? null : "The execution service has no installed languages." });
  } catch {
    res.status(502).json({ error: "Could not load languages from the execution service." });
  }
});

function stageError(stage, label) {
  if (!stage || (stage.code === 0 && !stage.status && !stage.signal)) return null;
  if (stage.status === "TO") return `${label} timed out.`;
  if (stage.status === "OL" || stage.status === "EL") return `${label} exceeded the output limit.`;
  if (stage.signal) return `${label} stopped (${stage.signal}).`;
  return Number.isInteger(stage.code) ? `${label} failed with exit code ${stage.code}.` : `${label} failed.`;
}

router.post("/run", async (req, res) => {
  if (!process.env.PISTON_API_URL) {
    return res.status(503).json({ error: "The execution service is not configured." });
  }
  const { language, version, code, stdin = "" } = req.body || {};
  if (typeof language !== "string" || !validLanguage.test(language) ||
      typeof version !== "string" || !validVersion.test(version) ||
      typeof code !== "string" || !code.trim() || code.length > 64000 ||
      typeof stdin !== "string" || stdin.length > 16000) {
    return res.status(400).json({ error: "Select a runtime and provide up to 64,000 characters of code and 16,000 characters of input." });
  }
  const user = req.user.id;
  if (activeUsers.has(user) || activeUsers.size >= 4) {
    return res.status(429).json({ error: "The runner is busy. Try again shortly." });
  }
  activeUsers.add(user);
  try {
    const { compile, run } = await piston("execute", {
      language, version, stdin, files: [{ content: code }],
      compile_timeout: 10000,
      run_timeout: 3000
    });
    const error = stageError(compile, "Compilation") || stageError(run, "Execution") ||
      (!run ? "The runner did not return an execution result." : null);
    const output = [compile?.output, run?.output].filter(Boolean).join("\n");
    res.json({ error, output: output.length > MAX_OUTPUT ? `${output.slice(0, MAX_OUTPUT)}\n[Output truncated]` : output });
  } catch {
    res.status(502).json({ error: "The execution service could not run this program. Check that the selected runtime is installed." });
  } finally {
    activeUsers.delete(user);
  }
});

export default router;
