import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#2D5A88", "#D95338", "#B76E14", "#1E7A58"];

export default function TrendChart({ data, lines, height = 220, xLabel }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-muted font-medium">No history yet — solve a few problems to see trends.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: xLabel ? 17 : 0 }}>
        <CartesianGrid stroke="#E6DEC8" vertical={false} />
        <XAxis
          dataKey="index"
          label={xLabel ? { value: xLabel, position: "insideBottom", offset: -11, fontSize: 11 } : undefined}
          tick={{ fontSize: 11, fill: "#44403C", fontWeight: 600 }}
          tickLine={false}
          axisLine={{ stroke: "#1C1917", strokeWidth: 1.5 }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#44403C", fontWeight: 600 }}
          tickLine={false}
          axisLine={{ stroke: "#1C1917", strokeWidth: 1.5 }}
          domain={[0, 100]}
        />
        <Tooltip
          contentStyle={{
            fontSize: 12,
            borderRadius: 14,
            backgroundColor: "#FFFFFF",
            border: "2px solid #1C1917",
            color: "#1C1917",
            boxShadow: "3px 3px 0px #1C1917"
          }}
          labelFormatter={(v, payload) =>
            payload?.[0]?.payload?.problem ? `#${v} — ${payload[0].payload.problem}` : `#${v}`
          }
        />
        {lines.length > 1 && <Legend wrapperStyle={{ fontSize: 12, color: "#1C1917", fontWeight: 600 }} />}
        {lines.map((l, i) => (
          <Line
            key={l.key}
            type="monotone"
            dataKey={l.key}
            name={l.name || l.key}
            stroke={l.color || COLORS[i % COLORS.length]}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 1.5, stroke: "#1C1917", fill: l.color || COLORS[i % COLORS.length] }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
