"use client";

import { useState, useEffect } from "react";
import { History, Search, RotateCcw, Trash2, X, BarChart2, TrendingUp, PieChart } from "lucide-react";

interface HistoryEntry {
  id: string;
  query: string;
  chartType: "bar" | "line" | "pie";
  resultCount: number;
  createdAt: number;
}

const STORAGE_KEY = "dw_query_history";
const MAX_HISTORY = 50;

export function saveToHistory(entry: Omit<HistoryEntry, "id">) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const history: HistoryEntry[] = raw ? JSON.parse(raw) : [];
    const newEntry: HistoryEntry = { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
    const updated = [newEntry, ...history.filter(h => h.query !== entry.query)].slice(0, MAX_HISTORY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

const chartIcons = { bar: BarChart2, line: TrendingUp, pie: PieChart };

interface QueryHistoryProps {
  onReplay: (query: string) => void;
}

export default function QueryHistory({ onReplay }: QueryHistoryProps) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [search, setSearch] = useState("");

  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setHistory(raw ? JSON.parse(raw) : []);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => { if (open) load(); }, [open]);

  const deleteEntry = (id: string) => {
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const clearAll = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const filtered = search.trim()
    ? history.filter(h => h.query.toLowerCase().includes(search.toLowerCase()))
    : history;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
        style={{
          background: "var(--bg-elevated)",
          color: "var(--text-secondary)",
          border: "1px solid var(--border)",
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--border-light)")}
        onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
        <History size={12} />
        History
        {history.length > 0 && (
          <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: "var(--accent-muted)", color: "var(--accent)", fontSize: 10 }}>
            {history.length}
          </span>
        )}
      </button>

      {/* Drawer */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.4)" }}
            onClick={() => setOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-80 z-50 flex flex-col animate-fade-in"
            style={{
              background: "var(--bg-surface)",
              borderLeft: "1px solid var(--border-light)",
              boxShadow: "-16px 0 48px rgba(0,0,0,0.4)",
            }}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2">
                <History size={14} style={{ color: "var(--accent)" }} />
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Query History</h3>
              </div>
              <button onClick={() => setOpen(false)} style={{ color: "var(--text-muted)" }}>
                <X size={15} />
              </button>
            </div>

            {/* Search */}
            <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
              <div className="relative">
                <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }} />
                <input
                  className="input-field pl-8 py-2 text-xs"
                  placeholder="Search queries…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-2">
                  <History size={22} style={{ color: "var(--text-muted)" }} />
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {search ? "No matching queries" : "No history yet"}
                  </p>
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {filtered.map(entry => {
                    const Icon = chartIcons[entry.chartType];
                    return (
                      <div key={entry.id}
                        className="group flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer"
                        style={{ background: "transparent" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-elevated)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                        onClick={() => { onReplay(entry.query); setOpen(false); }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                          style={{ background: "var(--accent-muted)" }}>
                          <Icon size={12} style={{ color: "var(--accent)" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>
                            {entry.query}
                          </p>
                          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                            {entry.resultCount} points · {timeAgo(entry.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={e => { e.stopPropagation(); onReplay(entry.query); setOpen(false); }}
                            className="p-1 rounded" style={{ color: "var(--jade)" }}
                            title="Re-run">
                            <RotateCcw size={11} />
                          </button>
                          <button
                            onClick={e => { e.stopPropagation(); deleteEntry(entry.id); }}
                            className="p-1 rounded" style={{ color: "var(--rose)" }}
                            title="Delete">
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {history.length > 0 && (
              <div className="px-4 py-3" style={{ borderTop: "1px solid var(--border)" }}>
                <button onClick={clearAll}
                  className="text-xs flex items-center gap-1.5 transition-colors"
                  style={{ color: "var(--text-muted)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--rose)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}>
                  <Trash2 size={11} /> Clear all history
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
