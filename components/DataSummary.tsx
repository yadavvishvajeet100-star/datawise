"use client";

import { useEffect, useState, useCallback } from "react";
import { Sparkles, RefreshCw, ChevronRight, TrendingUp, Hash, Tag, Calendar } from "lucide-react";
import { ParsedRow } from "@/components/AppContext";

interface ColStat {
  name: string;
  type: "numeric" | "categorical" | "date";
  uniqueValues: number;
  sampleValues: string[];
  min?: number;
  max?: number;
  avg?: number;
  nullCount: number;
}

interface SummaryData {
  summary: string;
  columnStats: ColStat[];
  suggestions: string[];
}

interface DataSummaryProps {
  csvData: ParsedRow[];
  csvHeaders: string[];
  onQuerySelect: (q: string) => void;
}

function formatNum(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return Number.isInteger(n) ? n.toLocaleString() : n.toFixed(1);
}

const typeIcons = {
  numeric: TrendingUp,
  categorical: Tag,
  date: Calendar,
};

const typeColors = {
  numeric: "var(--jade)",
  categorical: "var(--accent)",
  date: "#818cf8",
};

export default function DataSummary({ csvData, csvHeaders, onQuerySelect }: DataSummaryProps) {
  const [data, setData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = useCallback(async () => {
    if (!csvData.length) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headers: csvHeaders,
          sampleData: csvData.slice(0, 50),
          rowCount: csvData.length,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate summary");
      const result = await res.json();
      setData(result);
    } catch (e) {
      setError("Could not generate summary");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [csvData, csvHeaders]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  if (!csvData.length) return null;

  return (
    <div className="card p-5 mb-5 animate-fade-up"
      style={{ animationDelay: "0.1s", opacity: 0, animationFillMode: "forwards" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={13} style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Dataset Overview</h3>
        </div>
        <button onClick={fetchSummary} disabled={loading}
          className="p-1.5 rounded-lg transition-colors"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-elevated)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading && !data && (
        <div className="space-y-2">
          <div className="h-4 rounded shimmer" />
          <div className="h-4 rounded shimmer" style={{ width: "80%" }} />
        </div>
      )}

      {error && <p className="text-xs" style={{ color: "var(--rose)" }}>{error}</p>}

      {data && (
        <div className="space-y-4">
          {/* AI Summary text */}
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {data.summary}
          </p>

          {/* Column stats grid */}
          {data.columnStats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {data.columnStats.slice(0, 6).map(col => {
                const Icon = typeIcons[col.type];
                const color = typeColors[col.type];
                return (
                  <div key={col.name} className="p-3 rounded-xl"
                    style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Icon size={11} style={{ color }} />
                      <p className="text-xs font-medium truncate" style={{ color: "var(--text-secondary)" }}>
                        {col.name}
                      </p>
                    </div>
                    {col.type === "numeric" ? (
                      <div className="space-y-0.5">
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          avg <span style={{ color: "var(--text-primary)" }}>{col.avg !== undefined ? formatNum(col.avg) : "—"}</span>
                        </p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          range <span style={{ color: "var(--text-primary)" }}>
                            {col.min !== undefined && col.max !== undefined ? `${formatNum(col.min)}–${formatNum(col.max)}` : "—"}
                          </span>
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          <span style={{ color: "var(--text-primary)" }}>{col.uniqueValues}</span> unique
                        </p>
                        <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                          {col.sampleValues.slice(0, 2).join(", ")}
                          {col.sampleValues.length > 2 ? "…" : ""}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Smart suggestions */}
          {data.suggestions.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: "var(--text-muted)" }}>
                SUGGESTED QUERIES
              </p>
              <div className="space-y-1">
                {data.suggestions.map((s, i) => (
                  <button key={i}
                    onClick={() => onQuerySelect(s)}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg text-sm text-left transition-all group"
                    style={{ background: "var(--bg-elevated)" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-hover)"; e.currentTarget.style.borderColor = "var(--border-light)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-elevated)"; e.currentTarget.style.borderColor = "transparent"; }}>
                    <span style={{ color: "var(--text-secondary)" }}>{s}</span>
                    <ChevronRight size={12} style={{ color: "var(--text-muted)" }} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
