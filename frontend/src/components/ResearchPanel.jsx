export default function ResearchPanel({ research }) {
  if (!research) return null;
  const { substituted, weights, codingSkillWeights, evaluationWindow, timeBenchmarkSeconds } = research;

  return (
    <div className="card">
      <div className="card-title">Research Panel</div>

      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-graphite mb-1.5">Formula</p>
        <p className="font-mono text-xs sm:text-sm font-semibold text-ink bg-skySoft px-3.5 py-2.5 rounded-xl border border-ink/60 overflow-x-auto">
          ADS = {weights.H}H + {weights.I}I + {weights.R}R + {weights.T}T
        </p>
      </div>

      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-graphite mb-1.5">Substituted values (current student)</p>
        <p className="font-mono text-xs sm:text-sm font-semibold text-ink bg-butterSoft px-3.5 py-2.5 rounded-xl border border-ink/60 overflow-x-auto">
          ADS = {weights.H}({substituted.H}) + {weights.I}({substituted.I}) + {weights.R}({substituted.R}) + {weights.T}({substituted.T}) ={" "}
          <span className="font-bold underline decoration-2">{substituted.ADS}</span>
        </p>
      </div>

      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-graphite mb-1.5">Coding Skill formula (configurable)</p>
        <p className="font-mono text-xs sm:text-sm font-semibold text-ink bg-mintSoft px-3.5 py-2.5 rounded-xl border border-ink/60 overflow-x-auto">
          Skill = {codingSkillWeights.independentSolveRate}×IndependentSolve% +{" "}
          {codingSkillWeights.lowHintUsage}×(100−H) + {codingSkillWeights.lowAiReliance}×(100−I)
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-y-2.5 text-sm border-t border-ink/20 pt-4 mt-2">
        <dt className="text-graphite font-semibold">Assistance Framework</dt>
        <dd className="text-ink font-mono font-bold text-xs sm:text-sm">L1 → L2 → L3 → L4 → L5 → L6</dd>
        <dt className="text-graphite font-semibold">Model</dt>
        <dd className="text-ink font-medium">Qwen (local, default) · Gemini / Groq optional</dd>
        <dt className="text-graphite font-semibold">Evaluation Window</dt>
        <dd className="text-ink font-mono font-bold text-xs sm:text-sm">Last {evaluationWindow} Problems</dd>
        <dt className="text-graphite font-semibold">Time Benchmark</dt>
        <dd className="text-ink font-mono font-bold text-xs sm:text-sm">{Math.round(timeBenchmarkSeconds / 60)} min</dd>
      </dl>
    </div>
  );
}
