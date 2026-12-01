import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Terminal, Sparkles } from "lucide-react";
import { DiagramFrame, Node, Arrow } from "../components/diagrams/primitives";
import HeroMentorIllustration from "../components/illustrations/HeroMentorIllustration";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  { title: "Paste a problem", sub: "+ your code, in Workspace", kind: "io" },
  { title: "Analyze", sub: "Qwen mentor reviews it", kind: "llm" },
  { title: "Get a Hint", sub: "L1 → L6, graduated", kind: "llm" },
  { title: "Submit", sub: "Solved, or not yet", kind: "det" },
  { title: "Saved", sub: "Updates your metrics", kind: "store" }
];
const SW = 150, SH = 56, SY = 40, SGAP = 40;
const sx = (i) => 10 + i * (SW + SGAP);

const LADDER = [
  { lvl: "L1", name: "Nudge", band: "Conceptual", bg: "bg-mintSoft", desc: "Tiny directional hint" },
  { lvl: "L2", name: "Concept", band: "Conceptual", bg: "bg-skySoft", desc: "Core CS idea" },
  { lvl: "L3", name: "Direction", band: "Conceptual", bg: "bg-butterSoft", desc: "Break down steps" },
  { lvl: "L4", name: "Algorithm", band: "Procedural", bg: "bg-lavenderSoft", desc: "Plain-English plan" },
  { lvl: "L5", name: "Pseudocode", band: "Procedural", bg: "bg-peachSoft", desc: "Structured outline" },
  { lvl: "L6", name: "Implementation", band: "Solution", bg: "bg-butter", desc: "Full reference code" }
];

const METRICS = [
  {
    k: "H",
    label: "Highest Hint",
    weight: 0.35,
    bg: "bg-skySoft",
    blurb:
      "How deep the hints went on a problem — from L1 (a nudge) up to L6 (full implementation). Higher = you needed more explicit help."
  },
  {
    k: "I",
    label: "AI Interaction",
    weight: 0.25,
    bg: "bg-lavenderSoft",
    blurb:
      "What share of your submit attempts on a problem involved an AI hint. Higher = AI was part of more of your attempts."
  },
  {
    k: "R",
    label: "Recent Reliance",
    weight: 0.25,
    bg: "bg-peachSoft",
    blurb:
      "Out of your last 10 problems, how many needed any AI help at all. Higher = AI is showing up more often lately."
  },
  {
    k: "T",
    label: "Time-to-Help",
    weight: 0.15,
    bg: "bg-mintSoft",
    blurb:
      "How quickly you asked for a hint, relative to a 10-minute benchmark. Higher = you asked sooner rather than persisting alone."
  }
];
const MW = 210, MH = 44, MGAP = 16;
const my = (i) => 8 + i * (MH + MGAP);
const ADS_X = 300, ADS_Y = 66, ADS_W = 220, ADS_H = 96;

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14 animate-fade-up">
      {/* Handcrafted Playful Neo-Brutalist Hero */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-6 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="section-eyebrow">
            <Sparkles className="w-3.5 h-3.5" />
            AACM Research · Graduated L1–L6 Scaffolding
          </div>

          <h1 className="font-display text-3xl sm:text-[42px] font-bold text-ink leading-[1.13]">
            Friendly AI mentorship that{" "}
            <span className="relative inline-block">
              <span className="relative z-10">grows your coding skill</span>
              <svg
                className="absolute -bottom-1 left-0 w-full h-3.5 -z-0"
                viewBox="0 0 240 16"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 11 Q 65 3, 125 9 T 237 7"
                  fill="none"
                  stroke="#FFE57F"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-[15px] sm:text-base text-graphite leading-relaxed max-w-lg font-medium">
            Get the smallest helpful nudge first — never the full answer outright — while tracking
            your independent problem-solving growth over time.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link to={isAuthenticated ? "/workspace" : "/register"} className="btn-primary">
              <Terminal className="w-4 h-4" />
              {isAuthenticated ? "Open Workspace" : "Start Coding Session"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to={isAuthenticated ? "/dashboard" : "/login"} className="btn-secondary">
              <BarChart3 className="w-4 h-4" />
              {isAuthenticated ? "View Dashboard" : "Sign In"}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroMentorIllustration />
        </div>
      </section>

      {/* Graduated L1-L6 Scaffolding Spectrum */}
      <section className="surface-panel p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-ink/20">
          <div className="font-display text-sm font-bold uppercase tracking-wider text-ink">
            Graduated Assistance Spectrum (L1 → L6)
          </div>
          <span className="font-mono text-xs font-semibold bg-mintSoft border border-ink/70 px-2.5 py-0.5 rounded-full">
            Enforced by Level Controller + Level Guard
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LADDER.map((item) => (
            <div
              key={item.lvl}
              className={`rounded-2xl border border-ink/80 ${item.bg} p-3 shadow-brutal-sm hover:-translate-y-0.5 transition-transform`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs font-bold bg-ivory border border-ink/70 px-1.5 py-0.5 rounded-md">
                  {item.lvl}
                </span>
                <span className="text-[10px] font-mono font-semibold text-graphite">{item.band}</span>
              </div>
              <div className="font-display text-base font-bold text-ink">{item.name}</div>
              <div className="text-xs text-graphite mt-0.5 leading-snug font-medium">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 01: Workflow */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="section-eyebrow mb-2">01 · Workflow</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">How the site works</h2>
          </div>
          <p className="text-sm text-graphite font-medium max-w-md">
            Five auditable stages from initial code check to private score tracking.
          </p>
        </div>

        <DiagramFrame
          title="Fig. 1 — One problem, start to finish"
          viewBox={`0 0 ${sx(STEPS.length - 1) + SW + 10} 150`}
          caption="Every step here happens in the Workspace. Only the problem statement and scoring numbers are written to your history (never your code)."
        >
          {STEPS.map((s, i) => (
            <Node key={s.title} x={sx(i)} y={SY} w={SW} h={SH} title={s.title} sub={s.sub} kind={s.kind} />
          ))}
          {STEPS.slice(0, -1).map((_, i) => (
            <Arrow key={i} d={`M${sx(i) + SW} ${SY + SH / 2} H${sx(i + 1) - 1}`} color="accent" />
          ))}
        </DiagramFrame>
      </section>

      {/* Section 02: H / I / R / T / ADS */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="section-eyebrow mb-2">02 · Assessment Model</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              What H / I / R / T / ADS mean
            </h2>
          </div>
          <p className="text-sm text-graphite font-medium max-w-md">
            Deterministic equations computed in pure JavaScript — never estimated by an LLM.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-6">
            <DiagramFrame
              title="Fig. 2 — How ADS is built"
              viewBox="0 0 540 230"
              caption="H, I, R and T are each 0–100 scores computed from your problem history. ADS blends them with fixed weights into a single AI-dependency number, also 0–100."
            >
              {METRICS.map((m, i) => (
                <g key={m.k}>
                  <Node x={10} y={my(i)} w={MW} h={MH} title={`${m.k} — ${m.label}`} kind="det" />
                  <Arrow
                    d={`M${10 + MW} ${my(i) + MH / 2} L${ADS_X - 1} ${ADS_Y + ADS_H / 2}`}
                    color="accent"
                    label={`${Math.round(m.weight * 100)}%`}
                    lx={(10 + MW + ADS_X) / 2 + 10}
                    ly={my(i) + MH / 2 - 8}
                  />
                </g>
              ))}
              <Node x={ADS_X} y={ADS_Y} w={ADS_W} h={ADS_H} title="ADS" sub="AI Dependency Score" kind="llm" />
            </DiagramFrame>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {METRICS.map((m) => (
              <div key={m.k} className="surface-panel p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-display text-ink text-base font-bold flex items-center gap-2">
                    <span className={`font-mono text-xs font-bold ${m.bg} border border-ink/80 px-2 py-0.5 rounded-lg`}>
                      {m.k}
                    </span>
                    {m.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-graphite bg-cream border border-ink/50 px-2 py-0.5 rounded-full">
                    {Math.round(m.weight * 100)}%
                  </span>
                </div>
                <p className="text-sm text-graphite leading-relaxed">{m.blurb}</p>
              </div>
            ))}

            <div className="rounded-2xl bg-butterSoft border-2 border-ink shadow-brutal p-5">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
                <span className="font-display text-ink text-lg font-bold">
                  ADS — AI Dependency Score
                </span>
                <code className="font-mono text-xs font-bold text-ink bg-ivory border border-ink/80 px-2.5 py-0.5 rounded-full">
                  0.35H + 0.25I + 0.25R + 0.15T
                </code>
              </div>
              <p className="text-sm text-ink/90 leading-relaxed mt-1 font-medium">
                The single composite metric on your Dashboard — higher indicates heavier reliance on
                AI scaffolding; lower indicates independent problem solving.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
