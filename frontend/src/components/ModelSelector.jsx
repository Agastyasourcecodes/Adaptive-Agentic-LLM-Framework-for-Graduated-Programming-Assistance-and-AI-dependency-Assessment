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

export default function ModelSelector({ providers, value, onChange, disabled }) {
  const list = providers?.length ? providers : FALLBACK_LIST;
  const current = list.find((provider) => provider.id === value) || list[0];

  return (
    <label
      className="flex min-w-0 max-w-[55%] items-center gap-2 text-xs font-semibold text-ink sm:text-sm"
      title={`${current.vendor} · ${current.model} · ${status(current).text}`}
    >
      <span className="sr-only sm:not-sr-only">Model</span>
      <select
        className="min-h-10 min-w-0 max-w-full cursor-pointer truncate rounded-xl border border-ink/30 bg-ivory py-1.5 pl-2 pr-1 font-semibold text-ink hover:bg-butterSoft disabled:cursor-not-allowed disabled:opacity-60"
        value={current.id}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        {list.map((provider) => (
          <option key={provider.id} value={provider.id}>
            {provider.label}{status(provider).tone !== "ok" ? " · fallback" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
