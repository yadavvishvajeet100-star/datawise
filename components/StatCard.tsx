"use client";

import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  subtext?: string;
  trend?: { value: number; label: string };
  delay?: number;
}

export default function StatCard({ label, value, icon: Icon, color, subtext, trend, delay = 0 }: StatCardProps) {
  return (
    <div
      className="card p-4 animate-fade-up"
      style={{ animationDelay: `${delay}s`, opacity: 0, animationFillMode: "forwards" }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `${color}1a` }}>
          <Icon size={13} style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-semibold leading-none mb-1" style={{ color: "var(--text-primary)" }}>
        {value}
      </p>
      {subtext && (
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{subtext}</p>
      )}
      {trend && (
        <div className="flex items-center gap-1 mt-2">
          <span className="text-xs font-medium"
            style={{ color: trend.value >= 0 ? "var(--jade)" : "var(--rose)" }}>
            {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>{trend.label}</span>
        </div>
      )}
    </div>
  );
}
