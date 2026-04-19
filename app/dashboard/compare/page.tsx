"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart2, TrendingUp, PieChart, Columns, Upload, Trash2, Sparkles } from "lucide-react";
import { useApp, AnalysisResult } from "@/components/AppContext";
import DynamicChart from "@/components/DynamicChart";
import ExportButton from "@/components/ExportButton";

const chartIcons = { bar: BarChart2, line: TrendingUp, pie: PieChart };

function AnalysisSelector({
  analyses,
  selected,
  onSelect,
  slot,
}: {
  analyses: AnalysisResult[];
  selected: AnalysisResult | null;
  onSelect: (a: AnalysisResult | null) => void;
  slot: "A" | "B";
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm transition-all text-left"
        style={{
          background: "var(--bg-elevated)",
          border: `1px solid ${selected ? "var(--accent)" : "var(--border)"}`,
          color: selected ? "var(--text-primary)" : "var(--text-muted)",
        }}
      >
        <span className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0"
          style={{ background: "var(--accent-muted)", color: "var(--accent)" }}>{slot}</span>
        <span className="flex-1 truncate">
          {selected ? `"${selected.query}"` : `Select analysis for slot ${slot}…`}
        </span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>▾</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1.5 z-20 rounded-xl overflow-hidden shadow-xl max-h-56 overflow-y-auto"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-light)" }}>
            {selected && (
              <button onClick={() => { onSelect(null); setOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left transition-colors"
                style={{ borderBottom: "1px solid var(--border)" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <Trash2 size={12} style={{ color: "var(--rose)" }} />
                <span style={{ color: "var(--rose)" }}>Clear slot</span>
              </button>
            )}
            {analyses.length === 0 && (
              <p className="px-4 py-3 text-sm" style={{ color: "var(--text-muted)" }}>No analyses yet — run some queries first.</p>
            )}
            {analyses.map(a => {
              const Icon = chartIcons[a.chartType];
              return (
                <button key={a.id}
                  onClick={() => { onSelect(a); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors"
                  style={{ borderBottom: "1px solid var(--border)", background: selected?.id === a.id ? "var(--accent-muted)" : "transparent" }}
                  onMouseEnter={e => { if (selected?.id !== a.id) e.currentTarget.style.background = "var(--bg-hover)"; }}
                  onMouseLeave={e => { if (selected?.id !== a.id) e.currentTarget.style.background = "transparent"; }}>
                  <Icon size={12} style={{ color: "var(--accent)" }} className="shrink-0" />
                  <span className="truncate" style={{ color: "var(--text-primary)" }}>{a.query}</span>
                  <span className="ml-auto text-xs shrink-0" style={{ color: "var(--text-muted)" }}>{a.chartData.length} pts</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function SlotCard({ analysis, slot }: { analysis: AnalysisResult; slot: "A" | "B" }) {
  const Icon = chartIcons[analysis.chartType];
  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
            style={{ background: "var(--accent-muted)", color: "var(--accent)" }}>{slot}</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>"{analysis.query}"</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Icon size={11} style={{ color: "var(--text-muted)" }} />
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{analysis.chartType} · {analysis.chartData.length} pts</span>
            </div>
          </div>
        </div>
        <ExportButton analysis={analysis} />
      </div>

      {/* Insight */}
      <div className="flex items-start gap-2 p-3 rounded-xl mb-4"
        style={{ background: "var(--accent-muted)", border: "1px solid rgba(229,181,35,0.15)" }}>
        <Sparkles size={12} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{analysis.insight}</p>
      </div>

      <div className="flex-1">
        <DynamicChart type={analysis.chartType} data={analysis.chartData} columns={analysis.columns} height={240} />
      </div>
    </div>
  );
}

export default function ComparePage() {
  const { analyses } = useApp();
  const router = useRouter();
  const [slotA, setSlotA] = useState<AnalysisResult | null>(null);
  const [slotB, setSlotB] = useState<AnalysisResult | null>(null);

  if (analyses.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 animate-fade-up"
        style={{ opacity: 0, animationFillMode: "forwards" }}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "var(--bg-elevated)" }}>
          <Columns size={22} style={{ color: "var(--text-muted)" }} />
        </div>
        <h2 className="text-xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Nothing to compare yet</h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          Run at least two analyses in Insights first, then come back to compare them side-by-side.
        </p>
        <button className="btn-primary" onClick={() => router.push("/dashboard/insights")}>
          <Sparkles size={14} /> Go to Insights
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-up"
      style={{ animationDelay: "0.05s", opacity: 0, animationFillMode: "forwards" }}>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Compare
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Pick two analyses to view side-by-side
        </p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <AnalysisSelector analyses={analyses} selected={slotA} onSelect={setSlotA} slot="A" />
        <AnalysisSelector analyses={analyses} selected={slotB} onSelect={setSlotB} slot="B" />
      </div>

      {/* Comparison area */}
      {(slotA || slotB) ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slotA
            ? <SlotCard analysis={slotA} slot="A" />
            : <div className="card p-8 flex items-center justify-center" style={{ border: "2px dashed var(--border)" }}>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select an analysis for slot A</p>
              </div>
          }
          {slotB
            ? <SlotCard analysis={slotB} slot="B" />
            : <div className="card p-8 flex items-center justify-center" style={{ border: "2px dashed var(--border)" }}>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select an analysis for slot B</p>
              </div>
          }
        </div>
      ) : (
        <div className="card p-12 text-center" style={{ border: "2px dashed var(--border)", background: "transparent" }}>
          <Columns size={28} className="mx-auto mb-3 opacity-20" style={{ color: "var(--text-primary)" }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select analyses above to begin comparing</p>
        </div>
      )}

      {/* Stats comparison table */}
      {slotA && slotB && (
        <div className="card p-5 mt-4">
          <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>Side-by-Side Metrics</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left py-2 px-3 font-medium" style={{ color: "var(--text-muted)" }}>Metric</th>
                  <th className="text-left py-2 px-3 font-medium" style={{ color: "var(--accent)" }}>A — {slotA.query.slice(0, 30)}{slotA.query.length > 30 ? "…" : ""}</th>
                  <th className="text-left py-2 px-3 font-medium" style={{ color: "#818cf8" }}>B — {slotB.query.slice(0, 30)}{slotB.query.length > 30 ? "…" : ""}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "Chart type",    a: slotA.chartType,                   b: slotB.chartType },
                  { label: "Data points",   a: slotA.chartData.length.toString(), b: slotB.chartData.length.toString() },
                  { label: "Group column",  a: slotA.columns.x,                   b: slotB.columns.x },
                  { label: "Metric column", a: slotA.columns.y,                   b: slotB.columns.y },
                  {
                    label: "Top value",
                    a: String(slotA.chartData[0]?.[slotA.columns.x] ?? "—"),
                    b: String(slotB.chartData[0]?.[slotB.columns.x] ?? "—"),
                  },
                  {
                    label: "Top metric",
                    a: String(slotA.chartData[0]?.[slotA.columns.y] ?? "—"),
                    b: String(slotB.chartData[0]?.[slotB.columns.y] ?? "—"),
                  },
                ].map(({ label, a, b }) => (
                  <tr key={label} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td className="py-2.5 px-3 font-medium" style={{ color: "var(--text-muted)" }}>{label}</td>
                    <td className="py-2.5 px-3" style={{ color: "var(--text-primary)" }}>{a}</td>
                    <td className="py-2.5 px-3" style={{ color: "var(--text-primary)" }}>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
