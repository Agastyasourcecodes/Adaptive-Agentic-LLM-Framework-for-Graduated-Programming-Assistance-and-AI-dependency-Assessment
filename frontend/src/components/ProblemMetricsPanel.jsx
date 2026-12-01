import { useEffect, useState, useCallback } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";
import api from "../api/client";

function MetricChip({ label, value }) {
  return (
    <div className="flex flex-col items-center border border-ink/60 bg-cream rounded-xl px-2.5 py-1.5 min-w-[56px]">
      <span className="text-[10px] font-mono uppercase tracking-wider text-graphite font-semibold">{label}</span>
      <span className="font-display text-lg font-bold text-ink tabular-nums">{value}</span>
    </div>
  );
}

function ProblemRow({ record }) {
  const [expanded, setExpanded] = useState(false);
  const { metrics } = record;

  return (
    <div className="py-4 first:pt-2 last:pb-2">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border-2 border-ink ${
                record.solved ? "bg-mintSoft text-ink" : "bg-cream text-graphite"
              }`}
            >
              {record.solved ? "Solved" : "Unresolved"}
            </span>
            <span className="text-xs text-muted font-mono font-semibold">
              {new Date(record.timestamp).toLocaleString()}
            </span>
            <span className="level-badge">{record.highestHintLabel}</span>
          </div>

          <p className={"text-sm text-ink font-medium whitespace-pre-wrap leading-relaxed " + (expanded ? "" : "line-clamp-2")}>
            {record.problemStatement}
          </p>
          {record.problemStatement && record.problemStatement.length > 140 && (
            <button
              className="text-xs link-underline mt-1.5"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? "Show less" : "Show full problem statement"}
            </button>
          )}

          <div className="text-xs text-graphite mt-2 font-mono font-semibold">
            {record.attempts} attempt{record.attempts === 1 ? "" : "s"} · {record.aiIterations} AI iteration
            {record.aiIterations === 1 ? "" : "s"}
            {record.timeToFirstHelp !== null && ` · first help at ${record.timeToFirstHelp}s`}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 shrink-0">
          <MetricChip label="H" value={metrics.H} />
          <MetricChip label="I" value={metrics.I} />
          <MetricChip label="R" value={metrics.R} />
          <MetricChip label="T" value={metrics.T} />
          <MetricChip label="ADS" value={metrics.ADS} />
        </div>
      </div>
    </div>
  );
}

export default function ProblemMetricsPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.getProblemMetrics());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div className="card-title mb-0">Per-Problem Dependency Breakdown</div>
        <button className="btn-secondary py-1.5 px-3 text-xs" onClick={load}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && <p className="text-sm text-graphite font-medium">Loading…</p>}
      {error && (
        <div className="flex items-start gap-2 text-sm font-semibold text-ink bg-terracottaSoft border-2 border-ink px-3.5 py-2.5 rounded-2xl">
          <AlertCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
          <span>Could not reach backend: {error}. Is the API server running?</span>
        </div>
      )}
      {!loading && !error && (!data || data.problems.length === 0) && (
        <p className="text-sm text-muted font-medium">No problems recorded yet.</p>
      )}

      {!loading && !error && data && data.problems.length > 0 && (
        <>
          <p className="text-xs text-graphite font-medium mb-3">
            <code className="font-mono font-bold text-ink bg-butterSoft border border-ink px-2 py-0.5 rounded-full">
              ADS = {data.weights.H}H + {data.weights.I}I + {data.weights.R}R + {data.weights.T}T
            </code>{" "}
            computed per attempt (not averaged over the evaluation window like the dashboard totals).
          </p>
          <div className="divide-y-2 divide-ink/15">
            {data.problems.map((record) => (
              <ProblemRow key={record.id} record={record} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
