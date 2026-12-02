import { Link } from "react-router-dom";
import { Terminal } from "lucide-react";
import TrendChart from "./charts/TrendChart";
import HintDistributionChart from "./charts/HintDistributionChart";
import HistoryTable from "./HistoryTable";
import EmptyTelemetryIllustration from "./illustrations/EmptyTelemetryIllustration";
import CodingSkillProgress from "./CodingSkillProgress";

function StripMetric({ label, value, suffix = "", bg = "bg-ivory", note }) {
  return (
    <div className={`p-4 sm:p-5 ${bg}`}>
      <div className="text-[11px] font-display uppercase tracking-[0.1em] text-graphite font-bold mb-1.5">
        {label}
      </div>
      <div className="metric-value">
        {value}
        {suffix && <span className="text-xl text-graphite font-semibold ml-0.5">{suffix}</span>}
      </div>
      {note && <div className="text-[11px] font-mono font-semibold text-muted mt-1">{note}</div>}
    </div>
  );
}

export default function Dashboard({ data, loading }) {
  if (loading) {
    return (
      <div className="surface-panel p-8 flex items-center gap-3 text-sm font-display font-semibold text-ink">
        <span className="w-3 h-3 rounded-full bg-butter border-2 border-ink animate-bounce" />
        Loading dashboard telemetry…
      </div>
    );
  }
  if (!data) {
    return (
      <div className="surface-panel p-6 text-sm font-medium text-graphite">
        No data available. Is the API server running?
      </div>
    );
  }

  const { scores, problemsSolved, totalProblems, distribution, trends, history } = data;

  if (totalProblems === 0) {
    return (
      <div className="surface-panel text-center py-12 px-6">
        <EmptyTelemetryIllustration />
        <div className="card-title mb-2">No problems recorded yet</div>
        <p className="text-sm text-graphite font-medium max-w-md mx-auto mb-6 leading-relaxed">
          Record a problem in the Workspace to get your first Coding Skill score.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/workspace" className="btn-primary">
            <Terminal className="w-4 h-4" />
            Open Workspace →
          </Link>
          <Link to="/" className="btn-secondary">
            What do these metrics mean?
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CodingSkillProgress score={scores.codingSkill} history={trends.skill} />

      <div className="surface-panel grid grid-cols-2 divide-x-2 divide-ink overflow-hidden">
        <StripMetric label="Problems Solved" value={`${problemsSolved} / ${totalProblems}`} bg="bg-butterSoft" note="of recorded problems" />
        <StripMetric label="Solved Without AI" value={scores.independentSolvePercent} suffix="%" bg="bg-mintSoft" note="share of recent problems" />
      </div>

      <div className="card">
        <h2 className="card-title">Coding Skill Over Time</h2>
        <TrendChart
          data={trends.skill}
          xLabel="Recorded problem"
          lines={[{ key: "CodingSkill", name: "Coding Skill", color: "#2D5A88" }]}
        />
      </div>

      <div className="card">
        <div className="card-title">Recent Problem History</div>
        <HistoryTable history={history} />
      </div>

      <details className="surface-panel p-4 sm:p-5">
        <summary className="cursor-pointer font-display font-bold text-ink">AI dependency and hint details</summary>
        <div className="mt-4 space-y-4">
          <div className="surface-panel grid grid-cols-2 overflow-hidden sm:grid-cols-3 lg:grid-cols-5">
            <StripMetric label="AI Dependency (ADS)" value={scores.ADS} bg="bg-peachSoft" note="lower = more independent" />
            <StripMetric label="H — Highest Hint" value={scores.H} note="weight 35%" />
            <StripMetric label="I — AI Interaction" value={scores.I} note="weight 25%" />
            <StripMetric label="R — Recent Reliance" value={scores.R} note="weight 25%" />
            <StripMetric label="T — Time-to-Help" value={scores.T} note="weight 15%" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <div className="card-title">AI Dependency Trend</div>
              <TrendChart data={trends.ads} lines={[{ key: "ADS", name: "ADS", color: "#D95338" }]} />
            </div>
            <div className="card">
              <div className="card-title">H / I / R / T Trends</div>
              <TrendChart
                data={trends.hirt}
                lines={[
                  { key: "H", name: "H", color: "#2D5A88" },
                  { key: "I", name: "I", color: "#D95338" },
                  { key: "R", name: "R", color: "#B76E14" },
                  { key: "T", name: "T", color: "#1E7A58" }
                ]}
              />
            </div>
            <div className="card">
              <div className="card-title">L1–L6 Hint Distribution</div>
              <HintDistributionChart distribution={distribution} />
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}
