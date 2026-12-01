import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const LEVEL_COLORS = ["#9EE8C8", "#B6E0FE", "#FFE57F", "#D8C7FF", "#FF9B7A", "#2D5A88"];

export default function HintDistributionChart({ distribution, height = 220 }) {
  const data = Object.entries(distribution || {}).map(([level, count]) => ({ level, count }));
  const allZero = data.every((d) => d.count === 0);

  if (allZero) {
    return <p className="text-sm text-muted font-medium">No hints requested yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid stroke="#E6DEC8" vertical={false} />
        <XAxis
          dataKey="level"
          tick={{ fontSize: 11, fill: "#44403C", fontWeight: 600 }}
          tickLine={false}
          axisLine={{ stroke: "#1C1917", strokeWidth: 1.5 }}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11, fill: "#44403C", fontWeight: 600 }}
          tickLine={false}
          axisLine={{ stroke: "#1C1917", strokeWidth: 1.5 }}
        />
        <Tooltip
          cursor={{ fill: "#FFF3C4", opacity: 0.5 }}
          contentStyle={{
            fontSize: 12,
            borderRadius: 14,
            backgroundColor: "#FFFFFF",
            border: "2px solid #1C1917",
            color: "#1C1917",
            boxShadow: "3px 3px 0px #1C1917"
          }}
        />
        <Bar dataKey="count" radius={[8, 8, 0, 0]} stroke="#1C1917" strokeWidth={1.8}>
          {data.map((_, i) => (
            <Cell key={i} fill={LEVEL_COLORS[i % LEVEL_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
