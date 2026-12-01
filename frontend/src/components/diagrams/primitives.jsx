// Small SVG building blocks shared by all framework diagrams.
export const C = {
  ink: "#1C1917",
  line: "#1C1917",
  muted: "#6E675F",
  accent: "#2D5A88",
  soft: "#E5F4FF",
  tan: "#D95338",
  tanSoft: "#FFE4DA",
  butter: "#FFE57F",
  lavender: "#D8C7FF",
  mint: "#9EE8C8"
};

export function Defs() {
  return (
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={C.muted} />
      </marker>
      <marker id="arrAccent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={C.ink} />
      </marker>
      <marker id="arrTan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={C.tan} />
      </marker>
    </defs>
  );
}

/** kind: "llm" (lavender) | "det" (ivory) | "store" (peach) | "io" (mint pill) */
export function Node({ x, y, w, h, title, sub, kind = "det" }) {
  const styles = {
    llm: { fill: C.lavender, stroke: C.ink, t: C.ink, s: "#44403C" },
    det: { fill: "#FFFFFF", stroke: C.ink, t: C.ink, s: C.muted },
    store: { fill: C.tanSoft, stroke: C.ink, t: C.ink, s: "#44403C" },
    io: { fill: C.mint, stroke: C.ink, t: C.ink, s: "#44403C" }
  }[kind];
  const rx = kind === "io" ? h / 2 : 12;
  return (
    <g>
      <rect x={x + 2} y={y + 2} width={w} height={h} rx={rx} fill={C.ink} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={styles.fill} stroke={styles.stroke} strokeWidth="2" />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 4)} textAnchor="middle" fontSize="12" fontWeight="700" fill={styles.t}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fontSize="10" fontWeight="500" fill={styles.s}>
          {sub}
        </text>
      )}
    </g>
  );
}

export function Arrow({ d, kind = "solid", color = "muted", label, lx, ly }) {
  const stroke = { muted: C.muted, accent: C.ink, tan: C.tan }[color];
  const marker = { muted: "arr", accent: "arrAccent", tan: "arrTan" }[color];
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeDasharray={kind === "dashed" ? "5 4" : undefined}
        markerEnd={`url(#${marker})`}
      />
      {label && (
        <text x={lx} y={ly} textAnchor="middle" fontSize="10" fontWeight="700" fill={stroke}>
          {label}
        </text>
      )}
    </g>
  );
}

export function Diamond({ cx, cy, w = 100, h = 62, lines }) {
  return (
    <g>
      <polygon
        points={`${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`}
        fill={C.butter}
        stroke={C.ink}
        strokeWidth="2"
      />
      {lines.map((l, i) => (
        <text
          key={i}
          x={cx}
          y={cy + 4 + (i - (lines.length - 1) / 2) * 12}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={C.ink}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

export function Legend({ items, x, y }) {
  return (
    <g>
      {items.map((it, i) => (
        <g key={i} transform={`translate(${x}, ${y + i * 22})`}>
          <rect width="14" height="14" rx="4" fill={it.fill} stroke={C.ink} strokeWidth="1.6" />
          <text x="20" y="11" fontSize="10" fontWeight="600" fill={C.ink}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  );
}

export function DiagramFrame({ title, caption, children, viewBox }) {
  return (
    <figure className="surface-panel p-4 sm:p-5">
      <div className="card-title mb-3">{title}</div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={viewBox}
          className="w-full min-w-[680px]"
          role="img"
          aria-label={title}
          fontFamily="Bricolage Grotesque, Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
        >
          <Defs />
          {children}
        </svg>
      </div>
      {caption && <figcaption className="text-xs text-graphite font-medium mt-3 leading-relaxed">{caption}</figcaption>}
    </figure>
  );
}
