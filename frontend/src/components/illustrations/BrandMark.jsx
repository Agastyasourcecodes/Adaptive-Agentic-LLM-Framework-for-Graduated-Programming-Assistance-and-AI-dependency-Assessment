export default function BrandMark({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      {/* Offset neo-brutalist shadow */}
      <rect x="4" y="5" width="34" height="34" rx="11" fill="#1C1917" />
      {/* Cute rounded butter-yellow mascot head */}
      <rect x="2" y="3" width="34" height="34" rx="11" fill="#FFE57F" stroke="#1C1917" strokeWidth="2.4" />
      {/* Little antenna */}
      <line x1="19" y1="3" x2="19" y2="0.5" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
      {/* Blinking eyes */}
      <g className="animate-blink-eyes" style={{ transformOrigin: "19px 18px" }}>
        <circle cx="13" cy="18" r="2.2" fill="#1C1917" />
        <circle cx="25" cy="18" r="2.2" fill="#1C1917" />
      </g>
      {/* Rosy cheeks */}
      <ellipse cx="9.5" cy="21.5" rx="2.4" ry="1.5" fill="#FF9B7A" />
      <ellipse cx="28.5" cy="21.5" rx="2.4" ry="1.5" fill="#FF9B7A" />
      {/* Happy smile */}
      <path d="M15.5 23.5 Q19 27 22.5 23.5" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
      {/* Tiny graduated L-bars on forehead */}
      <rect x="13" y="8" width="3" height="4" rx="1" fill="#9EE8C8" stroke="#1C1917" strokeWidth="1" />
      <rect x="17.5" y="7" width="3" height="5" rx="1" fill="#D8C7FF" stroke="#1C1917" strokeWidth="1" />
      <rect x="22" y="6" width="3" height="6" rx="1" fill="#FF9B7A" stroke="#1C1917" strokeWidth="1" />
    </svg>
  );
}
