"use client";

import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  accent?: boolean;
}

export default function EmptyState({ icon: Icon, title, description, action, accent }: EmptyStateProps) {
  return (
    <div className="card p-12 text-center animate-fade-up"
      style={{ opacity: 0, animationFillMode: "forwards" }}>
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
        style={{ background: accent ? "var(--accent-muted)" : "var(--bg-elevated)" }}>
        <Icon size={22} style={{ color: accent ? "var(--accent)" : "var(--text-muted)" }} />
      </div>
      <h3 className="text-base font-semibold mb-2" style={{ color: "var(--text-primary)" }}>{title}</h3>
      <p className="text-sm mb-6 max-w-xs mx-auto" style={{ color: "var(--text-secondary)" }}>
        {description}
      </p>
      {action && (
        <button className="btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
