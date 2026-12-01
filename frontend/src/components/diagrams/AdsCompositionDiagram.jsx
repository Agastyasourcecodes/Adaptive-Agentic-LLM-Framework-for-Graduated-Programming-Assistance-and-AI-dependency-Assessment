const PARTS = [
  { k: "H", name: "Highest Hint", color: "#B6E0FE" },
  { k: "I", name: "AI Interaction", color: "#D8C7FF" },
  { k: "R", name: "Recent Reliance", color: "#FF9B7A" },
  { k: "T", name: "Time-to-Help", color: "#9EE8C8" }
];

export default function AdsCompositionDiagram({ research }) {
  if (!research) return null;
  const { weights, substituted } = research;
  let acc = 0;

  return (
    <figure className="card">
      <div className="card-title">ADS composition (weight × current value)</div>

      <div
        className="flex h-10 w-full border-2 border-ink rounded-2xl overflow-hidden divide-x-2 divide-ink"
        role="img"
        aria-label="ADS weight composition"
      >
        {PARTS.map((p) => (
          <div
            key={p.k}
            style={{ width: `${weights[p.k] * 100}%`, background: p.color }}
            className="flex items-center justify-center text-ink text-xs font-mono font-bold"
          >
            {p.k} · {Math.round(weights[p.k] * 100)}%
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-3.5">
        {PARTS.map((p) => {
          const value = Number(substituted[p.k]) || 0;
          const contribution = weights[p.k] * value;
          acc += contribution;
          return (
            <div key={p.k}>
              <div className="flex justify-between text-xs text-graphite font-semibold mb-1.5">
                <span>
                  <span className="text-ink font-bold">{p.k}</span> — {p.name}
                </span>
                <span className="font-mono">
                  {weights[p.k]} × {value.toFixed(1)} ={" "}
                  <span className="text-ink font-bold">{contribution.toFixed(1)}</span>
                </span>
              </div>
              <div className="h-3 bg-cream border-2 border-ink rounded-full overflow-hidden">
                <div
                  style={{ width: `${Math.min(100, value)}%`, background: p.color }}
                  className="h-full rounded-full transition-all duration-500"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t-2 border-ink flex justify-between items-baseline text-sm">
        <span className="text-graphite font-semibold">Σ contributions = ADS</span>
        <span className="font-display text-2xl font-bold text-ink tabular-nums">{acc.toFixed(1)}</span>
      </div>
      <figcaption className="text-xs text-graphite font-medium mt-2.5 leading-relaxed">
        Bars show each component&apos;s 0–100 value; the sum of weighted contributions equals the AI Dependency Score.
        All values are computed in <code className="mx-1 font-mono font-bold text-ink">scoringService.js</code>, never by an LLM.
      </figcaption>
    </figure>
  );
}
