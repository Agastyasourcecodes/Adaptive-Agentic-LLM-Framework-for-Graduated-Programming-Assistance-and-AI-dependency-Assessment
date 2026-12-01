const PLANNED = {
  hint: [
    ["Session Manager", "deterministic"],
    ["Level Controller", "deterministic"],
    ["Hint Agent", "llm"],
    ["Level Guard", "rules"],
    ["Telemetry Recorder", "deterministic"]
  ],
  analyze: [
    ["Session Manager", "deterministic"],
    ["Analyzer Agent", "llm"],
    ["Signal Parser", "deterministic"]
  ]
};

const KIND_LABEL = { llm: "LLM", rules: "rules", deterministic: "deterministic" };
const PROVIDER_NAME = { qwen: "Qwen", gemini: "Gemini", groq: "Groq" };

function Dot({ status }) {
  const cls = {
    done: "bg-mint border-ink",
    warn: "bg-peach border-ink",
    fallback: "bg-butter border-ink",
    running: "bg-lavender border-ink animate-bounce",
    queued: "bg-ivory border-ink"
  }[status];
  return <span className={`relative z-10 mt-1 w-3.5 h-3.5 rounded-full border-2 shrink-0 ${cls}`} />;
}

export default function AgentPipeline({ running, trace, kind }) {
  let steps;
  if (running) {
    const planned = PLANNED[running];
    steps = planned.map(([agent, k]) => ({
      agent,
      kind: k,
      status: k === "llm" ? "running" : "queued",
      detail: k === "llm" ? "waiting for model…" : "queued"
    }));
  } else if (trace?.length) {
    steps = trace;
  } else {
    steps = PLANNED.hint.map(([agent, k]) => ({ agent, kind: k, status: "queued", detail: null }));
  }

  const totalMs = !running && trace?.length ? trace.reduce((s, t) => s + t.ms, 0) : null;
  const idle = !running && !trace?.length;

  return (
    <div className="surface-panel p-5">
      <div className="flex items-center justify-between mb-1.5">
        <div className="card-title mb-0">Agentic Workflow</div>
        {totalMs !== null && (
          <span className="text-xs font-mono font-bold bg-skySoft border-2 border-ink px-2 py-0.5 rounded-full">
            {totalMs} ms
          </span>
        )}
      </div>
      <p className="text-xs text-graphite font-medium mb-4">
        {idle
          ? "Run Analyze or Get Next Hint to see the live agent trace."
          : running
          ? `Running ${running === "hint" ? "hint" : "analysis"} pipeline…`
          : `Last run: ${kind === "hint" ? "hint" : "analysis"} pipeline`}
      </p>

      <ol className="relative">
        <span className="absolute left-[6px] top-2 bottom-2 w-0.5 bg-ink/25" aria-hidden />
        {steps.map((s, i) => (
          <li
            key={`${s.id || s.agent}-${i}`}
            className={`relative flex gap-3 pb-4 last:pb-0 ${s.status === "queued" ? "opacity-55" : ""}`}
          >
            <Dot status={s.status} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-sm text-ink font-bold">{s.agent}</span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-ink ${
                    s.kind === "llm"
                      ? "bg-lavenderSoft text-ink"
                      : "bg-cream text-graphite"
                  }`}
                >
                  {KIND_LABEL[s.kind]}
                </span>
                {typeof s.ms === "number" && !running && (
                  <span className="text-[11px] text-graphite font-mono font-semibold ml-auto">{s.ms} ms</span>
                )}
              </div>
              {s.detail && <p className="text-xs text-graphite mt-0.5 break-words font-medium">{s.detail}</p>}
              {s.kind === "llm" && s.provider && (
                <p className={`text-[11px] mt-1 font-mono font-semibold ${s.status === "fallback" ? "text-ochre" : "text-cobalt"}`}>
                  {s.status === "fallback"
                    ? `↩ ${PROVIDER_NAME[s.requested]} → ${PROVIDER_NAME[s.provider]} (${s.fallbackReason})`
                    : `via ${PROVIDER_NAME[s.provider]} · ${s.model}`}
                </p>
              )}
              {s.status === "warn" && s.kind === "rules" && (
                <p className="text-[11px] text-terracotta mt-1 font-bold">Guard intervened</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
