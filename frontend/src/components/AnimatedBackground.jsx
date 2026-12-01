export default function AnimatedBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-cream"
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Organic hand-painted pastel washes & brushstrokes */}
        <path
          d="M-70 -20 C110 -50, 260 40, 210 185 C165 315, 10 310, -70 230 Z"
          fill="#FFF1B8"
          opacity="0.85"
        />
        <path
          d="M1170 -40 C1330 -60, 1495 35, 1475 205 C1450 335, 1265 305, 1185 195 C1120 105, 1125 5, 1170 -40 Z"
          fill="#EFE9FF"
          opacity="0.85"
        />
        <path
          d="M-60 660 C85 600, 295 655, 310 795 C325 910, 120 950, -60 905 Z"
          fill="#DCF7EA"
          opacity="0.85"
        />
        <path
          d="M1135 715 C1225 620, 1440 615, 1495 760 C1540 880, 1380 955, 1190 915 C1075 890, 1075 780, 1135 715 Z"
          fill="#FFE4DA"
          opacity="0.85"
        />

        {/* Hand-painted marker swipe accents */}
        <path
          d="M180 420 C245 408, 315 415, 368 424"
          stroke="#FFE57F"
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M1070 485 C1135 472, 1205 478, 1260 490"
          stroke="#B6E0FE"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.4"
        />

        {/* Scattered programming-related doodles */}
        {/* Top-left: { } + fn() */}
        <g stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.16">
          <path d="M54 142 C42 142, 44 158, 34 162 C44 166, 42 182, 54 182" />
          <path d="M92 142 C104 142, 102 158, 112 162 C102 166, 104 182, 92 182" />
          <text x="61" y="166" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700" fill="#1C1917" stroke="none">
            fn
          </text>
          <path d="M138 104 L141 114 L151 117 L141 120 L138 130 L135 120 L125 117 L135 114 Z" fill="#FFE57F" />
        </g>

        {/* Top-right: => arrow, squiggle & array brackets */}
        <g stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" opacity="0.15">
          <path d="M1262 128 Q1280 112, 1296 128 T1330 128 T1364 128" />
          <text x="1320" y="218" fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="700" fill="#1C1917" stroke="none">
            {"=>"}
          </text>
          <circle cx="1378" cy="252" r="9" strokeDasharray="4 4" />
        </g>

        {/* Mid-margin subtle dot clusters */}
        <g fill="#C9BEA8" opacity="0.5">
          <circle cx="72" cy="440" r="2" />
          <circle cx="96" cy="440" r="2" />
          <circle cx="72" cy="464" r="2" />
          <circle cx="96" cy="464" r="2" />
          <circle cx="1348" cy="450" r="2" />
          <circle cx="1372" cy="450" r="2" />
          <circle cx="1348" cy="474" r="2" />
          <circle cx="1372" cy="474" r="2" />
        </g>

        {/* Bottom-left: binary tree doodle */}
        <g stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" opacity="0.15">
          <circle cx="72" cy="760" r="8" fill="#FFFFFF" />
          <circle cx="126" cy="730" r="6.5" fill="#FFE57F" />
          <circle cx="134" cy="790" r="6.5" fill="#FF9B7A" />
          <line x1="79" y1="755" x2="120" y2="733" />
          <line x1="79" y1="764" x2="128" y2="787" />
        </g>

        {/* Bottom-right: </> code tag & loop */}
        <g stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.15">
          <path d="M1325 765 L1313 777 L1325 789" />
          <path d="M1345 765 L1357 777 L1345 789" />
          <line x1="1338" y1="762" x2="1332" y2="792" />
          <path d="M1248 806 L1252 815 L1261 819 L1252 823 L1248 832 L1244 823 L1235 819 L1244 815 Z" fill="#D8C7FF" />
        </g>
      </svg>

      {/* Subtle handcrafted paper grain texture */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.032] mix-blend-multiply" aria-hidden="true">
        <filter id="aacm-cartoon-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#aacm-cartoon-grain)" />
      </svg>
    </div>
  );
}
