import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import Workspace from "../components/Workspace";
import KnowledgeBase from "../components/KnowledgeBase";
import ModelSelector from "../components/ModelSelector";
import AgentPipeline from "../components/AgentPipeline";
import LevelLadder from "../components/LevelLadder";
import ArchitectureDiagram from "../components/diagrams/ArchitectureDiagram";
import EscalationDiagram from "../components/diagrams/EscalationDiagram";
import FallbackDiagram from "../components/diagrams/FallbackDiagram";
import api from "../api/client";

const STORAGE_KEY = "mentor.provider";
const TABS = [
  { id: "arch", label: "Architecture" },
  { id: "esc", label: "Hint Escalation" },
  { id: "route", label: "Model Routing" }
];

function loadProvider() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "qwen";
  } catch {
    return "qwen";
  }
}

export default function WorkspacePage() {
  const [provider, setProvider] = useState(loadProvider);
  const [providers, setProviders] = useState(null);
  const [running, setRunning] = useState(null);
  const [trace, setTrace] = useState(null);
  const [traceKind, setTraceKind] = useState(null);
  const [level, setLevel] = useState(0);
  const [tab, setTab] = useState("arch");

  const refreshProviders = useCallback(async () => {
    try {
      const res = await api.getProviders();
      setProviders(res.providers);
    } catch {
      setProviders(null);
    }
  }, []);

  useEffect(() => {
    refreshProviders();
  }, [refreshProviders]);

  function choose(id) {
    setProvider(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* storage unavailable */
    }
  }

  function handleRunStart(kind) {
    setRunning(kind);
  }

  function handleRunResult({ kind, trace: t, level: l }) {
    setRunning(null);
    if (kind === null) {
      setTrace(null);
      setTraceKind(null);
      setLevel(0);
      return;
    }
    if (t) {
      setTrace(t);
      setTraceKind(kind);
    }
    if (typeof l === "number") setLevel(l);
    refreshProviders();
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 animate-fade-up">
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="section-eyebrow mb-2">Interactive Lab</div>
            <h1 className="font-display text-3xl font-bold text-ink">Workspace</h1>
            <p className="text-sm text-graphite font-medium mt-1">
              Analyze your attempt, step through graduated L1–L6 hints, and submit when finished.
            </p>
          </div>
          <Link to="/dashboard" className="btn-secondary self-start sm:self-auto">
            <BarChart3 className="w-4 h-4" />
            View Dashboard
          </Link>
        </div>

        <ModelSelector providers={providers} value={provider} onChange={choose} disabled={running !== null} />
      </section>

      <section className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Workspace provider={provider} onRunStart={handleRunStart} onRunResult={handleRunResult} />
          <KnowledgeBase />
        </div>
        <div className="space-y-6">
          <AgentPipeline running={running} trace={trace} kind={traceKind} />
          <LevelLadder level={level} />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <div className="section-eyebrow mb-2">Under the Hood</div>
          <h2 className="font-display text-2xl font-bold text-ink">Framework Architecture</h2>
          <p className="text-sm text-graphite font-medium mt-1">
            How the agents, the deterministic level controller, and the model router interact.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`font-display text-sm font-semibold px-4 py-2 rounded-2xl border-2 border-ink transition-all duration-150 ${
                tab === t.id
                  ? "bg-butter shadow-brutal-sm text-ink"
                  : "bg-ivory text-graphite hover:bg-butterSoft/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="animate-fade-up" key={tab}>
          {tab === "arch" && <ArchitectureDiagram />}
          {tab === "esc" && <EscalationDiagram currentLevel={level} />}
          {tab === "route" && <FallbackDiagram />}
        </div>
      </section>
    </main>
  );
}
