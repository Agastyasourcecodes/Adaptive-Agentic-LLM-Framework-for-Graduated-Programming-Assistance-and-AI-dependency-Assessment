const NAMES = ["Nudge", "Concept", "Direction", "Algorithm", "Pseudocode", "Implementation"];
const COLORS = ["bg-mint", "bg-sky", "bg-butter", "bg-lavender", "bg-peach", "bg-terracotta"];

export default function LevelLadder({ level }) {
  return (
    <div className="surface-panel p-5">
      <div className="card-title">Assistance Level (this problem)</div>
      <div className="flex gap-1.5" role="img" aria-label={`Current level ${level || "none"}`}>
        {NAMES.map((n, i) => {
          const reached = level >= i + 1;
          const active = level === i + 1;
          return (
            <div key={n} className="flex-1">
              <div
                className={`h-3.5 rounded-lg border-2 border-ink transition-all duration-200 ${
                  reached ? COLORS[i] : "bg-cream"
                } ${active ? "shadow-brutal-sm -translate-y-0.5" : ""}`}
              />
              <div className={`text-[10px] mt-1.5 text-center font-mono ${active ? "text-ink font-bold" : "text-muted"}`}>
                L{i + 1}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-graphite font-medium mt-3">
        {level
          ? `L${level} — ${NAMES[level - 1]} revealed so far.`
          : "No hint requested yet — full independence preserved."}
      </p>
    </div>
  );
}
