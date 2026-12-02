import { useEffect, useRef, useState } from "react";
import { Copy, Download, FlaskConical } from "lucide-react";
import { METADATA_MARKER, streamLabSolutions } from "../api/lab";
import AttemptRunner from "../components/AttemptRunner";
import LabCodeEditor from "../components/LabCodeEditor";

const AGENTS = [
  { id: "qwen", name: "Qwen", tint: "bg-lavenderSoft" },
  { id: "gemini", name: "Gemini", tint: "bg-skySoft" },
  { id: "groq", name: "Groq", tint: "bg-mintSoft" }
];
const LANGUAGES = {
  javascript: { name: "JavaScript", extension: "js", runner: "javascript" },
  python: { name: "Python", extension: "py", runner: "python" },
  java: { name: "Java", extension: "java", runner: "java" },
  cpp: { name: "C++", extension: "cpp", runner: "c++" }
};
const statuses = { idle: "Ready", queued: "Connecting", start: "Generating", delta: "Streaming", done: "Complete", error: "Failed", stopped: "Stopped" };
const comparison = [["Approach", "approach"], ["Time complexity", "time"], ["Auxiliary space", "space"], ["Trade-offs", "tradeoffs"]];

function initialResults(status = "idle") {
  return Object.fromEntries(AGENTS.map(({ id }) => [id, { status, raw: "" }]));
}

function streamingCode(raw) {
  const marker = raw.indexOf(METADATA_MARKER);
  let code = marker >= 0 ? raw.slice(0, marker) : raw;
  if (marker < 0) {
    const tail = code.slice(code.lastIndexOf("\n") + 1).trimStart();
    if (tail && METADATA_MARKER.startsWith(tail)) code = code.slice(0, code.lastIndexOf("\n") + 1);
  }
  return code.replace(/^```[^\n]*(?:\n|$)/, "").replace(/\n```\s*$/, "");
}

function SolutionCard({ agent, result, language }) {
  const [copyStatus, setCopyStatus] = useState("");
  const code = result.code ?? streamingCode(result.raw);
  const canExport = code.trim() && ["done", "error", "stopped"].includes(result.status);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy unavailable. Select the code to copy it.");
    }
  }

  function downloadCode() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    const javaClass = code.match(/\bpublic\s+(?:(?:final|abstract)\s+)?class\s+([A-Za-z_$][\w$]*)/)?.[1];
    link.download = language === "java" ? `${javaClass || "Main"}.java` : `${agent.id}.${LANGUAGES[language].extension}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <article className="surface-panel min-w-0 space-y-3 p-3">
      <header className={`flex flex-wrap items-start justify-between gap-2 rounded-xl px-3 py-2 ${agent.tint}`}>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold">{agent.name}</h2>
          {result.model && <p className="break-all font-mono text-xs text-graphite">{result.model}</p>}
        </div>
        <span role="status" className="rounded-full border border-ink/30 bg-ivory px-2 py-0.5 text-xs font-semibold">{statuses[result.status]}</span>
      </header>
      <LabCodeEditor code={code} language={language} label={`${agent.name} solution code`} />
      {result.error && <p role="alert" className="rounded-lg bg-terracottaSoft p-2 text-xs">{result.error}</p>}
      <p className="text-xs font-semibold text-graphite">
        Generation time {result.elapsedMs == null ? "—" : `${(result.elapsedMs / 1000).toFixed(2)} s`}
      </p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className="btn-ghost disabled:opacity-40" disabled={!canExport} onClick={copyCode}>
          <Copy aria-hidden="true" className="h-4 w-4" /> Copy
        </button>
        <button type="button" className="btn-ghost disabled:opacity-40" disabled={!canExport} onClick={downloadCode}>
          <Download aria-hidden="true" className="h-4 w-4" /> Download
        </button>
      </div>
      {copyStatus && <p role="status" className="text-xs text-graphite">{copyStatus}</p>}
      {result.status === "done" && (
        <details className="border-t border-ink/20 pt-2">
          <summary className="cursor-pointer text-sm font-semibold">Run solution</summary>
          <AttemptRunner code={code} initialLanguage={LANGUAGES[language].runner} showTiming />
        </details>
      )}
    </article>
  );
}

export default function CodingLabPage() {
  const [problem, setProblem] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [resultLanguage, setResultLanguage] = useState(language);
  const [results, setResults] = useState(initialResults);
  const [running, setRunning] = useState(false);
  const [runId, setRunId] = useState(0);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  function settleUnfinished(status, error) {
    setResults((previous) => Object.fromEntries(Object.entries(previous).map(([id, result]) => [
      id, ["queued", "start", "delta"].includes(result.status) ? { ...result, status, error } : result
    ])));
  }

  async function generate(event) {
    event.preventDefault();
    if (request.current || !problem.trim()) return;
    const controller = new AbortController();
    request.current = controller;
    setResults(initialResults("queued"));
    setResultLanguage(language);
    setRunId((id) => id + 1);
    setRunning(true);
    try {
      await streamLabSolutions(problem.trim(), language, ({ provider, type, text, ...data }) => {
        if (controller.signal.aborted) return;
        setResults((previous) => {
          if (!Object.hasOwn(previous, provider)) return previous;
          const result = previous[provider];
          return {
            ...previous,
            [provider]: { ...result, ...data, status: type, raw: result.raw + (text || "") }
          };
        });
      }, controller.signal);
      if (!controller.signal.aborted) settleUnfinished("error", "The lab connection ended before this agent finished.");
    } catch (error) {
      if (!controller.signal.aborted) settleUnfinished("error", error.message);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setRunning(false);
      }
    }
  }

  function stop() {
    request.current?.abort();
    request.current = null;
    settleUnfinished("stopped");
    setRunning(false);
  }

  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold sm:text-3xl">
        <FlaskConical aria-hidden="true" className="h-6 w-6" /> Multi-Agent Coding Lab
      </h1>
      <form className="surface-panel space-y-3 p-4" onSubmit={generate}>
        <label htmlFor="lab-problem" className="block text-sm font-semibold">Coding problem</label>
        <textarea id="lab-problem" className="input-field block min-h-24 resize-y" required maxLength={12000}
          value={problem} onChange={(event) => setProblem(event.target.value)}
          placeholder="Paste your problem, constraints, and examples…" />
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-semibold">
            Language
            <select className="input-field w-auto py-2" value={language} onChange={(event) => setLanguage(event.target.value)}>
              {Object.entries(LANGUAGES).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <button type="submit" className="btn-primary" disabled={running || !problem.trim()}>Generate solutions</button>
          {running && <button type="button" className="btn-ghost" onClick={stop}>Stop</button>}
        </div>
        <p className="text-xs text-graphite">Each agent generates a full solution independently. Lab runs are excluded from hint levels and dependency scores.</p>
      </form>
      <div className="grid gap-4 lg:grid-cols-3">
        {AGENTS.map((agent) => <SolutionCard key={`${runId}:${agent.id}`} agent={agent} result={results[agent.id]} language={resultLanguage} />)}
      </div>
      {AGENTS.some(({ id }) => results[id].status === "done") && (
        <section className="surface-panel space-y-2 p-4" aria-labelledby="lab-comparison">
          <h2 id="lab-comparison" className="card-title">Solution Comparison</h2>
          <p className="text-xs text-graphite">Complexity and trade-offs are estimates reported by each agent.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] table-fixed text-left text-sm">
              <thead><tr><th scope="col" className="w-28 p-2">Measure</th>
                {AGENTS.map(({ id, name, tint }) => <th scope="col" className={`p-2 ${tint}`} key={id}>{name}</th>)}
              </tr></thead>
              <tbody>
                {comparison.map(([label, key]) => (
                  <tr className="border-b border-ink/15 align-top" key={key}>
                    <th scope="row" className="p-2">{label}</th>
                    {AGENTS.map(({ id }) => <td className="p-2 [overflow-wrap:anywhere]" key={id}>
                      {results[id].status === "done" ? results[id].metadata?.[key] || "Not reported" : statuses[results[id].status]}
                    </td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
