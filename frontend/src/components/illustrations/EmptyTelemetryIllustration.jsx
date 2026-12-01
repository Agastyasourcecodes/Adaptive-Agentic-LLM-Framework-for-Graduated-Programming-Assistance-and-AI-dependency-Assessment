export default function EmptyTelemetryIllustration() {
  return (
    <svg
      viewBox="0 0 240 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-56 h-auto mx-auto mb-4 select-none"
      aria-hidden="true"
    >
      {/* Pastel cloud backdrop */}
      <ellipse cx="120" cy="76" rx="92" ry="48" fill="#FFF1B8" />

      {/* Cute Chubby Smiling Notebook Character */}
      <g className="animate-bob-cheerful">
        <rect x="44" y="32" width="110" height="82" rx="16" fill="#1C1917" />
        <rect x="40" y="28" width="110" height="82" rx="16" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.4" />
        {/* Spiral rings */}
        <circle cx="56" cy="28" r="4" fill="#FF9B7A" stroke="#1C1917" strokeWidth="1.8" />
        <circle cx="76" cy="28" r="4" fill="#FFE57F" stroke="#1C1917" strokeWidth="1.8" />
        <circle cx="96" cy="28" r="4" fill="#9EE8C8" stroke="#1C1917" strokeWidth="1.8" />
        <circle cx="116" cy="28" r="4" fill="#D8C7FF" stroke="#1C1917" strokeWidth="1.8" />

        {/* Cute eyes & smile on notebook */}
        <g className="animate-blink-eyes" style={{ transformOrigin: "95px 62px" }}>
          <circle cx="80" cy="62" r="2.5" fill="#1C1917" />
          <circle cx="110" cy="62" r="2.5" fill="#1C1917" />
        </g>
        <ellipse cx="72" cy="69" rx="4" ry="2.2" fill="#FF9B7A" opacity="0.8" />
        <ellipse cx="118" cy="69" rx="4" ry="2.2" fill="#FF9B7A" opacity="0.8" />
        <path d="M89 70 Q95 76 101 70" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />

        {/* Mini progress line */}
        <polyline
          points="60,94 78,86 96,90 124,78"
          stroke="#1E7A58"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Floating L1 Star Badge */}
      <g className="animate-float-doodle">
        <circle cx="186" cy="54" r="18" fill="#9EE8C8" stroke="#1C1917" strokeWidth="2.4" />
        <text x="186" y="58.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1C1917">
          L1
        </text>
        <circle cx="186" cy="98" r="13" fill="#D8C7FF" stroke="#1C1917" strokeWidth="2.2" />
        <text x="186" y="102" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#1C1917">
          fx
        </text>
        <line x1="186" y1="72" x2="186" y2="85" stroke="#1C1917" strokeWidth="2" />
      </g>
    </svg>
  );
}
