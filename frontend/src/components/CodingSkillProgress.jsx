const LEVELS = [
  { name: "Beginner", min: 0, max: 55, range: "0–54.99", color: "bg-peach" },
  { name: "Intermediate", min: 55, max: 70, range: "55–69.99", color: "bg-butter" },
  { name: "Advanced", min: 70, max: 85, range: "70–84.99", color: "bg-mint" },
  { name: "Super Advanced", min: 85, max: 100, range: "85–100", color: "bg-lavender" }
];
const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export default function CodingSkillProgress({ score, history }) {
  const current = Math.max(0, Math.min(100, score));
  const level = LEVELS.find(({ max }) => current < max) || LEVELS[LEVELS.length - 1];
  const first = history?.[0]?.CodingSkill;
  const delta = Math.round((current - first) * 100) / 100;
  const hasHistory = history?.length > 1 && Number.isFinite(first);

  return (
    <section aria-labelledby="skill-progress" className="surface-panel space-y-4 bg-skySoft p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="skill-progress" className="text-sm font-bold text-graphite">Coding Skill</h2>
          <p className="font-display text-2xl font-bold leading-tight text-ink">{level.name}</p>
        </div>
        <p className="font-display text-3xl font-bold leading-none text-ink">
          {format.format(current)} <span className="text-sm text-graphite">/ 100</span>
        </p>
      </div>

      <div role="meter" aria-label="Coding skill score" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={current} aria-valuetext={`${format.format(current)} out of 100, ${level.name}`}
        className="relative mx-1 flex h-3.5 rounded-full border border-ink">
        {LEVELS.map(({ name, min, max, color }) => (
          <span key={name} aria-hidden="true" className={`${color} first:rounded-l-full ${max === 100 ? "rounded-r-full" : ""}`}
            style={{ width: `${max - min}%` }} />
        ))}
        <span aria-hidden="true" className="absolute top-1/2 h-5 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-ivory"
          style={{ left: `${current}%` }} />
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LEVELS.map(({ name, range, color }) => (
          <li key={name} aria-current={name === level.name ? "true" : undefined}
            className={`rounded-xl border px-2.5 py-1.5 text-xs ${name === level.name ? "border-ink bg-ivory" : "border-transparent"}`}>
            <span className="flex items-center gap-1.5 font-semibold">
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full border border-ink/40 ${color}`} />
              {name}
            </span>
            <span className="pl-4 text-graphite">{range}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/20 pt-3 text-xs">
        <p className="font-semibold text-ink">
          {hasHistory
            ? `${delta === 0 ? "No change" : `${delta > 0 ? "+" : "−"}${format.format(Math.abs(delta))} points`} since your first recorded problem`
            : "Your next recorded problem will show how your score changes."}
        </p>
        <p className="text-graphite">Based on independent solves, hints, and AI use in AACM.</p>
      </div>
    </section>
  );
}
