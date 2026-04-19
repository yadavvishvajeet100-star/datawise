"use client";

import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const COLORS = ["#e5b523", "#10b981", "#818cf8", "#fb923c", "#f43f5e", "#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#60a5fa"];

interface ChartProps {
  type: "bar" | "line" | "pie";
  data: Array<Record<string, string | number>>;
  columns: { x: string; y: string };
  height?: number;
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 shadow-xl"
      style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-light)", minWidth: 140 }}>
      <p className="text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: COLORS[i % COLORS.length] }}>
          {formatNum(p.value)}
        </p>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { percent: number } }>;
}) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl px-4 py-3 shadow-xl"
      style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-light)" }}>
      <p className="text-xs font-medium mb-1" style={{ color: "var(--text-secondary)" }}>{item.name}</p>
      <p className="text-sm font-semibold" style={{ color: "var(--accent)" }}>{formatNum(item.value)}</p>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{(item.payload.percent * 100).toFixed(1)}%</p>
    </div>
  );
};

function formatNum(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2);
}

function formatTick(val: string | number): string {
  if (typeof val === "number") return formatNum(val);
  return String(val).length > 10 ? String(val).slice(0, 10) + "…" : String(val);
}

export default function DynamicChart({ type, data, columns, height = 280 }: ChartProps) {
  if (!data.length) return (
    <div className="flex items-center justify-center rounded-xl"
      style={{ height, background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>No data to display</p>
    </div>
  );

  const { x, y } = columns;

  if (type === "bar") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 32 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey={x} tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            tickLine={false} axisLine={false}
            tickFormatter={formatTick}
            angle={data.length > 6 ? -30 : 0}
            textAnchor={data.length > 6 ? "end" : "middle"} />
          <YAxis tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            tickLine={false} axisLine={false} tickFormatter={formatNum} width={56} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(229,181,35,0.05)" }} />
          <Bar dataKey={y} radius={[6, 6, 0, 0]} maxBarSize={52}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.9} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey={x} tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            tickLine={false} axisLine={false} tickFormatter={formatTick} />
          <YAxis tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            tickLine={false} axisLine={false} tickFormatter={formatNum} width={56} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey={y} stroke="var(--accent)" strokeWidth={2.5}
            dot={{ fill: "var(--accent)", strokeWidth: 0, r: 4 }}
            activeDot={{ fill: "var(--accent)", r: 6, strokeWidth: 2, stroke: "var(--bg-base)" }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // Pie
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey={y} nameKey={x} cx="50%" cy="50%"
          innerRadius={height * 0.22} outerRadius={height * 0.38}
          paddingAngle={3} strokeWidth={0}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<PieTooltip />} />
        <Legend
          formatter={(value) => <span style={{ color: "var(--text-secondary)", fontSize: 11 }}>{value}</span>}
          iconSize={8} iconType="circle"
          wrapperStyle={{ paddingTop: 8 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
