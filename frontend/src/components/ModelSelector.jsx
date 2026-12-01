const FALLBACK_LIST = [
  { id: "qwen", label: "Qwen (Local)", vendor: "Ollama", model: "qwen2.5-coder", configured: true, cooldownSeconds: 0, isDefault: true },
  { id: "gemini", label: "Gemini", vendor: "Google", model: "gemini", configured: false, cooldownSeconds: 0 },
  { id: "groq", label: "Groq", vendor: "Groq", model: "groq", configured: false, cooldownSeconds: 0 }
];

function status(p) {
  if (p.id === "qwen") return { text: "Local · no key needed", tone: "ok" };
  if (!p.configured) return { text: "No API key — falls back to Qwen", tone: "off" };
  if (p.cooldownSeconds > 0) return { text: `Quota hit — cooling ${p.cooldownSeconds}s`, tone: "warn" };
  return { text: "API key active", tone: "ok" };
}

const DOT = {
  ok: "bg-mint border border-ink",
  warn: "bg-butter border border-ink",
  off: "bg-zinc-300 border border-ink"
};

export default function ModelSelector({ providers, value, onChange, disabled }) {
  const list = providers?.length ? providers : FALLBACK_LIST;

  return (
    <div className="surface-panel p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-3">
        <div className="card-title mb-0">Model Selection</div>
        <span className="text-xs text-graphite font-medium">
          Automatic fallback to Qwen if the selected API is unavailable or rate-limited
        </span>
      </div>

      <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Select model">
        {list.map((p) => {
          const s = status(p);
          const selected = value === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(p.id)}
              className={`text-left border-2 border-ink rounded-2xl px-4 py-3 transition-all duration-150 disabled:opacity-50 ${
                selected
                  ? "bg-butterSoft shadow-brutal-sm -translate-y-0.5"
                  : "bg-ivory hover:bg-cream"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-ink">{p.label}</span>
                {p.isDefault && (
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink border-2 border-ink bg-mintSoft px-2 py-0.5 rounded-full">
                    Default
                  </span>
                )}
              </div>
              <div className="font-mono text-[11px] text-graphite mt-0.5 truncate">
                {p.vendor} · {p.model}
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-ink">
                <span className={`inline-block w-2.5 h-2.5 rounded-full ${DOT[s.tone]}`} />
                <span className="truncate">{s.text}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
