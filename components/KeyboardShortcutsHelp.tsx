"use client";

import { useState, useEffect } from "react";
import { X, Command } from "lucide-react";

interface ShortcutRow {
  keys: string[];
  description: string;
}

const SHORTCUTS: { section: string; items: ShortcutRow[] }[] = [
  {
    section: "Navigation",
    items: [
      { keys: ["G", "D"], description: "Go to Dashboard" },
      { keys: ["G", "U"], description: "Go to Upload" },
      { keys: ["G", "I"], description: "Go to Insights" },
      { keys: ["G", "C"], description: "Go to Compare" },
      { keys: ["G", "S"], description: "Go to Settings" },
    ],
  },
  {
    section: "Analysis",
    items: [
      { keys: ["⌘", "↵"], description: "Submit query" },
      { keys: ["⌘", "K"], description: "Focus query input" },
      { keys: ["⌘", "H"], description: "Open query history" },
    ],
  },
  {
    section: "General",
    items: [
      { keys: ["?"], description: "Show this help" },
      { keys: ["Esc"], description: "Close modal / panel" },
    ],
  },
];

function Key({ children }: { children: string }) {
  return (
    <kbd className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold"
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-light)",
        color: "var(--text-secondary)",
        minWidth: 24,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
      {children}
    </kbd>
  );
}

export default function KeyboardShortcutsHelp() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); setOpen(v => !v); }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
      onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        style={{
          background: "var(--bg-surface)", border: "1px solid var(--border-light)",
          opacity: 0, animationFillMode: "forwards",
        }}
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2">
            <Command size={14} style={{ color: "var(--accent)" }} />
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Keyboard Shortcuts</h3>
          </div>
          <button onClick={() => setOpen(false)} style={{ color: "var(--text-muted)" }}>
            <X size={15} />
          </button>
        </div>

        {/* Shortcuts */}
        <div className="p-5 space-y-5">
          {SHORTCUTS.map(({ section, items }) => (
            <div key={section}>
              <p className="text-xs font-semibold mb-2.5"
                style={{ color: "var(--text-muted)", letterSpacing: "0.06em" }}>
                {section.toUpperCase()}
              </p>
              <div className="space-y-2">
                {items.map(({ keys, description }) => (
                  <div key={description} className="flex items-center justify-between">
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{description}</p>
                    <div className="flex items-center gap-1">
                      {keys.map((k, i) => <Key key={i}>{k}</Key>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 text-xs text-center" style={{ borderTop: "1px solid var(--border)", color: "var(--text-muted)" }}>
          Press <Key>?</Key> to toggle this panel
        </div>
      </div>
    </div>
  );
}
