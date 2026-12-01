export default function AuthCompanionIllustration() {
  return (
    <div className="w-full select-none">
      <svg
        viewBox="0 0 380 330"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Two cute chubby characters balancing coding skill and AI hints together"
      >
        {/* Frameless organic pastel backdrop */}
        <path
          d="M36 96 C62 32, 180 20, 278 48 C358 72, 366 196, 336 270 C304 334, 130 326, 56 276 C10 242, 16 146, 36 96 Z"
          fill="#DCF7EA"
        />
        <circle cx="290" cy="86" r="44" fill="#FFF1B8" opacity="0.85" />
        <circle cx="88" cy="236" r="36" fill="#EFE9FF" opacity="0.8" />

        {/* Ground line */}
        <line x1="42" y1="274" x2="332" y2="274" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />

        {/* Swaying cute balance beam */}
        <g className="animate-wiggle-gentle" style={{ transformOrigin: "187px 110px" }}>
          <line x1="94" y1="110" x2="280" y2="110" stroke="#1C1917" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="187" cy="110" r="8" fill="#FFE57F" stroke="#1C1917" strokeWidth="2.2" />

          {/* Left pan: Skill */}
          <line x1="104" y1="110" x2="90" y2="152" stroke="#1C1917" strokeWidth="1.8" />
          <line x1="104" y1="110" x2="118" y2="152" stroke="#1C1917" strokeWidth="1.8" />
          <rect x="66" y="152" width="76" height="32" rx="12" fill="#9EE8C8" stroke="#1C1917" strokeWidth="2" />
          <text x="104" y="172" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontSize="12" fontWeight="600" fill="#1C1917">
            Your Skill
          </text>

          {/* Right pan: Hints */}
          <line x1="270" y1="110" x2="256" y2="152" stroke="#1C1917" strokeWidth="1.8" />
          <line x1="270" y1="110" x2="284" y2="152" stroke="#1C1917" strokeWidth="1.8" />
          <rect x="232" y="152" width="76" height="32" rx="12" fill="#D8C7FF" stroke="#1C1917" strokeWidth="2" />
          <text x="270" y="172" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontSize="12" fontWeight="600" fill="#1C1917">
            L1–L6 Hints
          </text>
        </g>

        {/* Center stand */}
        <line x1="187" y1="118" x2="187" y2="274" stroke="#1C1917" strokeWidth="2.4" />
        <rect x="167" y="266" width="40" height="8" rx="4" fill="#FFE57F" stroke="#1C1917" strokeWidth="2" />

        {/* Left Chubby Coder Character */}
        <g className="animate-bob-cheerful">
          <path d="M56 274 C56 232, 68 214, 94 214 C118 214, 128 232, 128 274 Z" fill="#B6E0FE" stroke="#1C1917" strokeWidth="2.2" />
          <circle cx="92" cy="194" r="24" fill="#FAD4B8" stroke="#1C1917" strokeWidth="2.2" />
          <path d="M68 188 C68 164, 116 164, 116 188 Z" fill="#FF9B7A" stroke="#1C1917" strokeWidth="2.2" />
          <circle cx="92" cy="164" r="5.5" fill="#FFE57F" stroke="#1C1917" strokeWidth="1.8" />
          <g className="animate-blink-eyes" style={{ transformOrigin: "92px 195px" }}>
            <circle cx="84" cy="195" r="2.2" fill="#1C1917" />
            <circle cx="100" cy="195" r="2.2" fill="#1C1917" />
          </g>
          <ellipse cx="77" cy="201" rx="3.5" ry="2" fill="#FF8A7A" opacity="0.7" />
          <ellipse cx="107" cy="201" rx="3.5" ry="2" fill="#FF8A7A" opacity="0.7" />
          <path d="M87 202 Q92 207 97 202" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Right Chubby Mentor Buddy */}
        <g className="animate-bob-cheerful" style={{ animationDelay: "1.2s" }}>
          <path d="M248 274 C248 230, 260 212, 286 212 C312 212, 322 230, 322 274 Z" fill="#FFE57F" stroke="#1C1917" strokeWidth="2.2" />
          <circle cx="285" cy="192" r="24" fill="#FAD4B8" stroke="#1C1917" strokeWidth="2.2" />
          <circle cx="272" cy="172" r="9" fill="#2B2623" stroke="#1C1917" strokeWidth="2" />
          <circle cx="286" cy="168" r="10" fill="#2B2623" stroke="#1C1917" strokeWidth="2" />
          <circle cx="300" cy="173" r="8.5" fill="#2B2623" stroke="#1C1917" strokeWidth="2" />
          <g className="animate-blink-eyes" style={{ transformOrigin: "285px 194px" }}>
            <circle cx="277" cy="194" r="2.2" fill="#1C1917" />
            <circle cx="293" cy="194" r="2.2" fill="#1C1917" />
          </g>
          <ellipse cx="270" cy="200" rx="3.5" ry="2" fill="#FF8A7A" opacity="0.7" />
          <ellipse cx="300" cy="200" rx="3.5" ry="2" fill="#FF8A7A" opacity="0.7" />
          <path d="M280 201 Q285 206 290 201" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Floating metric pill */}
        <g className="animate-float-doodle">
          <rect x="44" y="42" width="84" height="26" rx="13" fill="#FFF3C4" stroke="#1C1917" strokeWidth="1.8" />
          <text x="86" y="59" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600" fill="#1C1917">
            {"{ H,I,R,T }"}
          </text>
        </g>

        {/* Caption */}
        <text x="187" y="304" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontSize="12.5" fontWeight="600" fill="#44403C">
          Learn independently with friendly AI guidance
        </text>
      </svg>
    </div>
  );
}
