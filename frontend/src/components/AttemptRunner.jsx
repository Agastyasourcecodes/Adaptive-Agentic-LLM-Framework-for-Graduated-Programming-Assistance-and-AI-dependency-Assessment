import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import api from "../api/client";

const BROWSER_LANGUAGES = { javascript: "JavaScript", java: "Java", "c++": "C++", python: "Python" };
const DEFAULT_RUNTIME = "javascript:local";
const runtimeKey = ({ language, version }) => `${language}:${version}`;

export default function AttemptRunner({ code, initialLanguage = "javascript", showTiming = false }) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [selection, setSelection] = useState(`${initialLanguage}:local`);
  const [languages, setLanguages] = useState([]);
  const [stdin, setStdin] = useState("");
  const cleanup = useRef(null);

  useEffect(() => () => cleanup.current?.(), []);
  useEffect(() => {
    const controller = new AbortController();
    api.getRunnerLanguages(controller.signal)
      .then(({ languages }) => setLanguages(languages))
      .catch(() => { /* Browser runtimes remain available. */ });
    return () => controller.abort();
  }, []);

  const local = selection.endsWith(":local");
  const localLanguage = selection.split(":")[0];
  const runtime = languages.find((item) => runtimeKey(item) === selection);

  async function runCode() {
    if (cleanup.current || !code.trim() || (!local && !runtime)) return;
    setResult(null);
    setRunning(true);
    const startedAt = performance.now();
    function finish(nextResult) {
      cleanup.current?.();
      setResult({ ...nextResult, elapsedMs: performance.now() - startedAt });
      setRunning(false);
    }
    if (!local) {
      const controller = new AbortController();
      cleanup.current = () => {
        controller.abort();
        cleanup.current = null;
      };
      try {
        const output = await api.runAttempt({ ...runtime, code, stdin }, controller.signal);
        if (!controller.signal.aborted) finish(output);
      } catch (error) {
        if (!controller.signal.aborted) finish({ output: "", error: error.message });
      }
      return;
    }
    try {
      const worker = new Worker(new URL("../workers/attempt.worker.js", import.meta.url), { type: "module" });
      const timeout = setTimeout(() => finish({
        output: "",
        error: "The runner timed out. Try again with a shorter snippet."
      }), 12000);
      cleanup.current = () => {
        clearTimeout(timeout);
        worker.terminate();
        cleanup.current = null;
      };
      worker.onmessage = ({ data }) => finish(data);
      worker.onerror = () => finish({ output: "", error: "The browser runner could not start." });
      worker.postMessage({ language: localLanguage, code, stdin });
    } catch {
      cleanup.current?.();
      setResult({ output: "", error: "The browser runner could not start." });
      setRunning(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm font-semibold">
          Language
          <select
            className="input-field w-auto max-w-[15rem] min-w-0 py-2"
            value={selection}
            disabled={running}
            onChange={(event) => {
              setSelection(event.target.value);
              setResult(null);
            }}
          >
            {Object.entries(BROWSER_LANGUAGES).map(([id, label]) => (
              <option key={id} value={`${id}:local`}>{label} (browser)</option>
            ))}
            {languages.length > 0 && (
              <optgroup label="Execution service">
                {languages.map((item) => (
                  <option key={runtimeKey(item)} value={runtimeKey(item)}>
                    {Object.hasOwn(BROWSER_LANGUAGES, item.language) ? BROWSER_LANGUAGES[item.language] : item.language} {item.version}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <button type="button" className="btn-secondary bg-mintSoft hover:bg-mint" disabled={running || !code.trim() || (!local && !runtime)} onClick={runCode}>
          <Play aria-hidden="true" className="h-4 w-4" />
          {running ? "Running…" : "Run Code"}
        </button>
      </div>
      {selection === DEFAULT_RUNTIME ? (
        <p className="text-xs font-medium text-graphite">Use <code>console.log()</code> for browser output.</p>
      ) : (
        <div className="space-y-2">
          {local && <p className="text-xs font-medium text-graphite">Browser mode supports basic snippets and selected libraries.</p>}
          <label className="block text-xs font-semibold">
            Program input (stdin, optional)
            <textarea className="input-field mt-1 resize-y font-mono" rows={2} maxLength={16000} value={stdin}
              disabled={running} onChange={(event) => setStdin(event.target.value)} />
          </label>
        </div>
      )}
      {result && (
        <div className="space-y-2 rounded-xl border border-ink bg-cream p-3 text-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Run output</h3>
          <div role="status">{result.error || (result.output ? "Finished" : "Finished with no output.")}</div>
          {showTiming && result.elapsedMs != null && (
            <p className="text-xs text-graphite">Run time including startup and transport: {Math.round(result.elapsedMs)} ms</p>
          )}
          {result.output && (
            <pre tabIndex={0} aria-label="Console output" className="max-h-40 overflow-auto whitespace-pre-wrap font-mono [overflow-wrap:anywhere]">
              {result.output}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
