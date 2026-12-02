import { useState } from "react";
import { Sparkles, SearchCode, CheckCircle2, Clock, RotateCcw, AlertTriangle, AlertCircle, Code2 } from "lucide-react";
import api from "../api/client";

const LEVEL_NAMES = {
  1: "Nudge",
  2: "Concept",
  3: "Direction",
  4: "Algorithm",
  5: "Pseudocode",
  6: "Implementation"
};
const NAME = { qwen: "Qwen", gemini: "Gemini", groq: "Groq" };

function ProviderChip({ info }) {
  if (!info) return null;
  return info.fallback ? (
    <span className="text-[11px] font-mono font-semibold text-ink border border-ink/70 bg-butterSoft px-2.5 py-0.5 rounded-full">
      ↩ served by {NAME[info.used]} · {info.fallbackReason}
    </span>
  ) : (
    <span className="text-[11px] font-mono font-semibold text-graphite border border-ink/40 bg-cream px-2.5 py-0.5 rounded-full">
      via {NAME[info.used]} · {info.model} · {info.latencyMs} ms
    </span>
  );
}

export default function Workspace({ provider, onRunStart, onRunResult, onProblemFinalized }) {
  const [problemText, setProblemText] = useState("");
  const [code, setCode] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [hints, setHints] = useState([]);
  const [browsedHintIndex, setBrowsedHintIndex] = useState(null);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [resolved, setResolved] = useState(false);

  const currentLevel = hints.length ? Math.max(...hints.map((h) => h.level)) : 0;
  const latestHintIndex = hints.length - 1;
  const activeHintIndex = browsedHintIndex ?? latestHintIndex;
  const activeHint = hints[activeHintIndex];
  const lastProvider = hints.length ? hints[hints.length - 1].provider : analysis?.provider;
  const lineCount = code ? code.split("\n").length : 1;

  async function handleAnalyze() {
    if (!problemText.trim()) {
      setError("Paste a problem statement first.");
      return;
    }
    setError(null);
    setLoading("analyze");
    onRunStart?.("analyze");
    try {
      const res = await api.analyze(problemText, code, provider);
      setAnalysis({ ...res.analysis, provider: res.provider });
      onRunResult?.({ kind: "analyze", trace: res.trace, level: res.currentLevel });
    } catch (e) {
      setError(e.message);
      onRunResult?.({ kind: "analyze", trace: null, level: currentLevel });
    } finally {
      setLoading(null);
    }
  }

  async function handleHint() {
    if (!problemText.trim()) {
      setError("Paste a problem statement first.");
      return;
    }
    setError(null);
    setLoading("hint");
    onRunStart?.("hint");
    try {
      const res = await api.getHint(problemText, code, provider);
      setHints((prev) => [...prev, { level: res.level, text: res.text, provider: res.provider }]);
      setBrowsedHintIndex(null);
      onRunResult?.({ kind: "hint", trace: res.trace, level: res.level });
    } catch (e) {
      setError(e.message);
      onRunResult?.({ kind: "hint", trace: null, level: currentLevel });
    } finally {
      setLoading(null);
    }
  }

  async function handleSubmit(solved) {
    if (!problemText.trim()) {
      setError("Paste a problem statement first.");
      return;
    }
    setError(null);
    setLoading("submit");
    try {
      const res = await api.submitAttempt(problemText, solved, false);
      if (res.finalized) {
        setResolved(true);
        onProblemFinalized?.();
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(null);
    }
  }

  function resetWorkspace() {
    setProblemText("");
    setCode("");
    setAnalysis(null);
    setHints([]);
    setBrowsedHintIndex(null);
    setResolved(false);
    setError(null);
    onRunResult?.({ kind: null, trace: null, level: 0 });
  }

  return (
    <div className="surface-panel p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-ink/20">
        <div className="card-title mb-0">Coding Workspace</div>
        {currentLevel > 0 ? (
          <span className="level-badge">
            L{currentLevel} — {LEVEL_NAMES[currentLevel]}
          </span>
        ) : (
          <span className="text-xs font-mono font-semibold text-muted">No hints revealed yet</span>
        )}
      </div>

      <div>
        <label htmlFor="ws-problem" className="text-xs font-bold uppercase tracking-wider text-ink block mb-1.5">
          Problem statement
        </label>
        <textarea
          id="ws-problem"
          className="input-field h-24 resize-y font-sans leading-relaxed"
          placeholder="Paste the coding problem statement here…"
          value={problemText}
          onChange={(e) => setProblemText(e.target.value)}
          disabled={resolved}
        />
      </div>

      <div className={`grid items-start gap-4 ${activeHint ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
        <div className="min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="ws-code" className="text-xs font-bold uppercase tracking-wider text-ink inline-flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" />
              Your code attempt
            </label>
            <span className="text-[11px] font-mono font-semibold text-muted">
              {lineCount} {lineCount === 1 ? "line" : "lines"} · never saved to DB
            </span>
          </div>
          <div className="rounded-2xl overflow-hidden border-2 border-ink bg-editor shadow-brutal-sm">
            <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-ink bg-[#2B2733]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-peach border border-ink" />
                <span className="w-3 h-3 rounded-full bg-butter border border-ink" />
                <span className="w-3 h-3 rounded-full bg-mint border border-ink" />
                <span className="ml-2 font-mono text-xs font-semibold text-cream">attempt.code</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-lavender">
                ephemeral buffer
              </span>
            </div>
            <textarea
              id="ws-code"
              className="w-full h-48 resize-y bg-editor text-cream placeholder:text-zinc-500 font-mono text-[13px] leading-relaxed px-4 py-3 focus:outline-none disabled:opacity-60"
              placeholder="// Paste or write your current solution attempt…"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={resolved}
              spellCheck={false}
            />
          </div>
        </div>

        {activeHint && (
          <section aria-label="Hint history" className="min-w-0 rounded-2xl border-2 border-ink bg-cream p-3 shadow-brutal-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-display font-bold text-ink uppercase tracking-wider">
                AI Mentor Response
              </h2>
              <span aria-live="polite" className="text-xs font-mono font-semibold text-muted">
                Hint {activeHintIndex + 1} of {hints.length}
              </span>
            </div>
            <div className="my-2 flex flex-wrap items-center gap-2 [overflow-wrap:anywhere]">
              <span className="level-badge">
                L{activeHint.level} — {LEVEL_NAMES[activeHint.level]}
              </span>
              <ProviderChip info={activeHint.provider} />
            </div>
            <div
              key={activeHintIndex}
              role="region"
              tabIndex={0}
              aria-label="Hint text"
              className="max-h-40 overflow-y-auto whitespace-pre-wrap text-sm font-medium leading-relaxed text-ink [overflow-wrap:anywhere]"
            >
              {activeHint.text}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-secondary px-3 py-1 text-xs"
                disabled={activeHintIndex === 0}
                onClick={() => setBrowsedHintIndex(activeHintIndex - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn-secondary px-3 py-1 text-xs"
                disabled={activeHintIndex === latestHintIndex}
                onClick={() => setBrowsedHintIndex(activeHintIndex + 1)}
              >
                Next
              </button>
            </div>
          </section>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 text-sm font-semibold text-ink bg-terracottaSoft border-2 border-ink px-3.5 py-2.5 rounded-2xl">
          <AlertCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {lastProvider?.fallback && (
        <div className="flex items-start gap-2.5 text-sm font-semibold text-ink bg-butterSoft border-2 border-ink px-3.5 py-2.5 rounded-2xl">
          <AlertTriangle className="w-4 h-4 text-ochre shrink-0 mt-0.5" />
          <span>
            <strong>{NAME[lastProvider.requested]}</strong> was unavailable ({lastProvider.fallbackReason}). The latest response was generated by{" "}
            <strong>Qwen</strong> instead.
          </span>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5 pt-1">
        <button className="btn-primary" onClick={handleAnalyze} disabled={loading !== null || resolved}>
          <SearchCode className="w-4 h-4" />
          {loading === "analyze" ? "Analyzing…" : "Analyze"}
        </button>
        <button className="btn-secondary bg-lavenderSoft hover:bg-lavender" onClick={handleHint} disabled={loading !== null || resolved}>
          <Sparkles className="w-4 h-4" />
          {loading === "hint" ? "Thinking…" : "Get Next Hint"}
        </button>
        <button className="btn-secondary bg-mintSoft hover:bg-mint" onClick={() => handleSubmit(true)} disabled={loading !== null || resolved}>
          <CheckCircle2 className="w-4 h-4" />
          Submit Attempt (Solved)
        </button>
        <button className="btn-secondary" onClick={() => handleSubmit(false)} disabled={loading !== null || resolved}>
          <Clock className="w-4 h-4" />
          Submit Attempt (Not Yet)
        </button>
      </div>

      {analysis && (
        <div className="rounded-2xl border-2 border-ink bg-skySoft p-4 text-sm space-y-2 shadow-brutal-sm animate-fade-up">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[11px] font-mono text-ink uppercase tracking-widest font-bold">
              Mentor Diagnostic
            </p>
            <ProviderChip info={analysis.provider} />
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <span>
              <span className="text-graphite">Status:</span>{" "}
              <span className="text-ink">{analysis.status}</span>
            </span>
            <span>
              <span className="text-graphite">Issue:</span>{" "}
              <span className="text-ink">{analysis.issueType}</span>
            </span>
          </div>
          <p className="text-ink leading-relaxed font-medium">{analysis.summary}</p>
        </div>
      )}

      {resolved && (
        <div className="rounded-2xl border-2 border-ink bg-mintSoft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-brutal-sm animate-fade-up">
          <div className="flex items-center gap-2 text-sm text-ink font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Problem recorded to history!</span>
          </div>
          <button className="btn-primary py-2" onClick={resetWorkspace}>
            <RotateCcw className="w-3.5 h-3.5" />
            Start Next Problem
          </button>
        </div>
      )}
    </div>
  );
}
