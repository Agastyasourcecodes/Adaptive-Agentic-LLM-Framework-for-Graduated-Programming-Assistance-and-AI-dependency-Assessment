import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Terminal, AlertCircle } from "lucide-react";
import Dashboard from "../components/Dashboard";
import ResearchPanel from "../components/ResearchPanel";
import ProblemMetricsPanel from "../components/ProblemMetricsPanel";
import AdsCompositionDiagram from "../components/diagrams/AdsCompositionDiagram";
import api from "../api/client";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    try {
      setDashboard(await api.getDashboard());
      setLoadError(null);
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12 animate-fade-up">
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="section-eyebrow mb-2">Telemetry &amp; Assessment</div>
            <h1 className="font-display text-3xl font-bold text-ink">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-graphite font-medium mt-1">
              Longitudinal progression across Coding Skill, AI Dependency (ADS), and H / I / R / T metrics.
            </p>
          </div>
          <Link to="/workspace" className="btn-primary self-start sm:self-auto">
            <Terminal className="w-4 h-4" />
            Open Workspace →
          </Link>
        </div>

        {loadError && (
          <div className="flex items-start gap-2.5 text-sm font-semibold text-ink bg-terracottaSoft border-2 border-ink px-4 py-3 rounded-2xl mb-5">
            <AlertCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
            <span>Could not reach backend: {loadError}. Is the API server running?</span>
          </div>
        )}

        <Dashboard data={dashboard} loading={loading} />
      </section>

      <section>
        <div className="mb-4">
          <div className="section-eyebrow mb-2">Attempt Ledger</div>
          <h2 className="font-display text-2xl font-bold text-ink">Problem Breakdown</h2>
        </div>
        <ProblemMetricsPanel />
      </section>

      <section>
        <div className="mb-4">
          <div className="section-eyebrow mb-2">Methodology</div>
          <h2 className="font-display text-2xl font-bold text-ink">Research Equations</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <ResearchPanel research={dashboard?.research} />
          <AdsCompositionDiagram research={dashboard?.research} />
        </div>
      </section>
    </main>
  );
}
