export default function HeroMentorIllustration() {
  return (
    <div className="relative w-full max-w-[480px] mx-auto select-none">
      <svg
        viewBox="0 0 480 370"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Expressive chubby programmer at a desk collaborating with a friendly AI mentor buddy"
      >
        {/* Frameless organic pastel backdrop — no browser box */}
        <path
          d="M46 154 C24 72, 128 24, 246 38 C364 52, 446 92, 452 192 C458 292, 372 346, 232 346 C92 346, 66 230, 46 154 Z"
          fill="#FFF1B8"
        />
        <circle cx="386" cy="96" r="52" fill="#EFE9FF" />
        <circle cx="96" cy="276" r="46" fill="#DCF7EA" />

        {/* Hand-painted pastel brush accents */}
        <path
          d="M110 82 C160 70, 224 74, 276 84"
          stroke="#FFE4DA"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M270 318 C320 312, 370 316, 412 322"
          stroke="#B6E0FE"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Scattered floating programming doodles */}
        <g className="animate-float-doodle">
          <path
            d="M78 96 L82 106 L92 110 L82 114 L78 124 L74 114 L64 110 L74 106 Z"
            fill="#FFE57F"
            stroke="#1C1917"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <text x="208" y="88" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700" fill="#1C1917" opacity="0.55">
            {"{ }"}
          </text>
          <circle cx="426" cy="238" r="5.5" fill="#B6E0FE" stroke="#1C1917" strokeWidth="1.6" />
        </g>

        {/* Grounded desk surface */}
        <line x1="48" y1="292" x2="432" y2="292" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />

        {/* Cute mug with happy face */}
        <g>
          <rect x="58" y="266" width="24" height="26" rx="6" fill="#FFE57F" stroke="#1C1917" strokeWidth="2" />
          <path d="M82 272 C90 272, 90 284, 82 284" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
          <circle cx="66" cy="278" r="1.4" fill="#1C1917" />
          <circle cx="74" cy="278" r="1.4" fill="#1C1917" />
          <path d="M68 282 Q70 284 72 282" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Chubby Human Programmer */}
        <g>
          {/* Round chair back */}
          <rect x="98" y="210" width="24" height="62" rx="12" fill="#B6E0FE" stroke="#1C1917" strokeWidth="2.2" />
          <line x1="110" y1="272" x2="110" y2="292" stroke="#1C1917" strokeWidth="2.2" />

          {/* Chubby cozy sweater body */}
          <path
            d="M112 292 C110 236, 126 204, 166 204 C204 204, 214 236, 214 292 Z"
            fill="#FF9B7A"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M148 206 Q166 218 184 206" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />

          {/* Chubby arm reaching to laptop */}
          <path d="M180 234 C194 252, 206 264, 224 268" stroke="#1C1917" strokeWidth="15" strokeLinecap="round" />
          <path d="M180 234 C194 252, 206 264, 224 268" stroke="#FF9B7A" strokeWidth="10.5" strokeLinecap="round" />
          <circle cx="226" cy="268" r="8" fill="#FAD4B8" stroke="#1C1917" strokeWidth="2" />

          {/* Chubby round head */}
          <circle cx="166" cy="170" r="34" fill="#FAD4B8" stroke="#1C1917" strokeWidth="2.4" />

          {/* Fluffy rounded cartoon hair */}
          <path
            d="M132 164 C128 134, 152 122, 174 126 C194 128, 206 144, 200 162 C192 148, 176 144, 160 148 C148 151, 140 160, 132 164 Z"
            fill="#2B2623"
            stroke="#1C1917"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M162 126 C164 114, 176 112, 176 125" fill="#2B2623" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />

          {/* Blinking eyes + round glasses */}
          <g className="animate-blink-eyes" style={{ transformOrigin: "172px 170px" }}>
            <circle cx="158" cy="170" r="2.5" fill="#1C1917" />
            <circle cx="182" cy="170" r="2.5" fill="#1C1917" />
          </g>
          <circle cx="158" cy="170" r="9.5" fill="#FFFFFF" fillOpacity="0.25" stroke="#1C1917" strokeWidth="2" />
          <circle cx="182" cy="170" r="9.5" fill="#FFFFFF" fillOpacity="0.25" stroke="#1C1917" strokeWidth="2" />
          <line x1="167.5" y1="170" x2="172.5" y2="170" stroke="#1C1917" strokeWidth="2" />

          {/* Rosy cheeks + cheerful smile */}
          <ellipse cx="147" cy="180" rx="5" ry="3" fill="#FF8A7A" opacity="0.7" />
          <ellipse cx="192" cy="180" rx="5" ry="3" fill="#FF8A7A" opacity="0.7" />
          <path d="M164 182 Q171 189 178 182" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Chunky Laptop */}
        <g>
          <path d="M216 292 L228 264 H314 L304 292 Z" fill="#EFE9FF" stroke="#1C1917" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M230 264 L244 190 H332 L316 264 Z" fill="#1E1B24" stroke="#1C1917" strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="252" y1="208" x2="290" y2="208" stroke="#FFE57F" strokeWidth="3" strokeLinecap="round" />
          <line x1="250" y1="221" x2="306" y2="221" stroke="#9EE8C8" strokeWidth="3" strokeLinecap="round" />
          <line x1="256" y1="234" x2="294" y2="234" stroke="#FF9B7A" strokeWidth="3" strokeLinecap="round" />
          <line x1="248" y1="247" x2="278" y2="247" stroke="#D8C7FF" strokeWidth="3" strokeLinecap="round" />
          <rect x="284" y="244" width="6" height="8" rx="1.5" fill="#FFE57F" className="animate-cursor-blink" />
        </g>

        {/* Dashed playful signal */}
        <path
          d="M326 212 C348 202, 344 180, 356 172"
          stroke="#1C1917"
          strokeWidth="2"
          strokeDasharray="5 5"
          className="animate-dash-flow"
        />

        {/* Cute Chubby AI Mentor Buddy floating organically */}
        <g className="animate-bob-cheerful">
          <g className="animate-wave-arm" style={{ transformOrigin: "352px 158px" }}>
            <path d="M352 158 C338 150, 334 140, 340 134" stroke="#1C1917" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M352 158 C338 150, 334 140, 340 134" stroke="#D8C7FF" strokeWidth="4.2" strokeLinecap="round" />
          </g>

          <rect x="350" y="120" width="76" height="62" rx="26" fill="#D8C7FF" stroke="#1C1917" strokeWidth="2.4" />
          <line x1="388" y1="120" x2="388" y2="104" stroke="#1C1917" strokeWidth="2.2" />
          <circle cx="388" cy="96" r="10" fill="#FFE57F" stroke="#1C1917" strokeWidth="2" />
          <text x="388" y="99.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#1C1917">
            L1
          </text>

          <rect x="362" y="134" width="52" height="32" rx="14" fill="#FFFFFF" stroke="#1C1917" strokeWidth="1.8" />
          <g className="animate-blink-eyes" style={{ transformOrigin: "388px 147px" }}>
            <circle cx="378" cy="147" r="2.5" fill="#1C1917" />
            <circle cx="398" cy="147" r="2.5" fill="#1C1917" />
          </g>
          <ellipse cx="372" cy="153" rx="3.5" ry="2" fill="#FF9B7A" />
          <ellipse cx="404" cy="153" rx="3.5" ry="2" fill="#FF9B7A" />
          <path d="M383 153 Q388 158 393 153" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />

          <rect x="330" y="192" width="110" height="26" rx="13" fill="#FFF3C4" stroke="#1C1917" strokeWidth="1.8" />
          <text x="385" y="209" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontSize="11" fontWeight="600" fill="#1C1917">
            Tiny nudge first!
          </text>
        </g>

        {/* Bottom organic badges */}
        <g>
          <rect x="52" y="308" width="136" height="22" rx="11" fill="#DCF7EA" stroke="#1C1917" strokeWidth="1.6" />
          <text x="120" y="322.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600" fill="#1C1917">
            Level Guard: ON
          </text>
        </g>
        <g>
          <rect x="278" y="308" width="150" height="22" rx="11" fill="#E5F4FF" stroke="#1C1917" strokeWidth="1.6" />
          <text x="353" y="322.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600" fill="#1C1917">
            ADS = 0.35H + 0.25I…
          </text>
        </g>
      </svg>
    </div>
  );
}
