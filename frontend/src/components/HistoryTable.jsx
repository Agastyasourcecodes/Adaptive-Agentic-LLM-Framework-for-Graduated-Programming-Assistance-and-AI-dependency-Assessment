export default function HistoryTable({ history }) {
  if (!history || history.length === 0) {
    return <p className="text-sm text-muted font-medium">No problems recorded yet.</p>;
  }

  const rows = [...history].reverse();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] font-display uppercase tracking-wider text-ink border-b border-ink/30">
            <th className="py-2.5 pr-4 font-bold">Problem</th>
            <th className="py-2.5 pr-4 font-bold">Attempts</th>
            <th className="py-2.5 pr-4 font-bold">Highest Hint</th>
            <th className="py-2.5 pr-4 font-bold">Dependency</th>
            <th className="py-2.5 pr-4 font-bold">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((h, i) => (
            <tr key={i} className="border-b border-ink/15 last:border-0 hover:bg-butterSoft/35 transition-colors">
              <td className="py-3 pr-4 text-ink font-semibold max-w-md truncate">{h.problem}</td>
              <td className="py-3 pr-4 font-mono text-graphite font-semibold tabular-nums">{h.attempts}</td>
              <td className="py-3 pr-4 font-mono text-ink font-bold tabular-nums">
                {h.highestHint > 0 ? `L${h.highestHint}` : "—"}
              </td>
              <td className="py-3 pr-4 font-mono text-graphite font-semibold tabular-nums">{h.dependency}</td>
              <td className="py-3 pr-4">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    h.solved ? "bg-mintSoft border-ink/70 text-ink" : "bg-cream border-ink/40 text-graphite"
                  }`}
                >
                  {h.solved ? "Solved" : "Unresolved"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
