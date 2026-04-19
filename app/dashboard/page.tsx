"use client";

import { useApp } from "@/components/AppContext";
import { useRouter } from "next/navigation";
import { BarChart2, Upload, Sparkles, TrendingUp, Table, ChevronRight, Database } from "lucide-react";
import { detectNumericColumns, detectCategoricalColumns } from "@/lib/dataProcessing";
import OnboardingModal from "@/components/OnboardingModal";

export default function DashboardPage() {
  const { csvData, csvHeaders, fileName, analyses } = useApp();
  const router = useRouter();

  const numericCols = detectNumericColumns(csvData);
  const categoricalCols = detectCategoricalColumns(csvData);

  const stats = [
    { label: "Rows", value: csvData.length.toLocaleString(), icon: Table, color: "var(--accent)" },
    { label: "Columns", value: csvHeaders.length.toString(), icon: Database, color: "var(--jade)" },
    { label: "Numeric Fields", value: numericCols.length.toString(), icon: TrendingUp, color: "#818cf8" },
    { label: "Analyses Run", value: analyses.length.toString(), icon: Sparkles, color: "#fb923c" },
  ];

  const hasData = csvData.length > 0;

  return (
    <>
    <OnboardingModal />
    <div className="max-w-5xl mx-auto animate-fade-up" style={{ animationDelay: "0.05s", opacity: 0, animationFillMode: "forwards" }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1" style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Dashboard
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {hasData ? `Analyzing ${fileName}` : "Upload a CSV to get started"}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: `${color}18` }}>
                <Icon size={13} style={{ color }} />
              </div>
            </div>
            <p className="text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>{value}</p>
          </div>
        ))}
      </div>

      {!hasData ? (
        /* Empty state */
        <div className="card p-12 text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: "var(--accent-muted)" }}>
            <Upload size={22} style={{ color: "var(--accent)" }} />
          </div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: "var(--text-primary)" }}>No data loaded</h3>
          <p className="text-sm mb-6 max-w-xs mx-auto" style={{ color: "var(--text-secondary)" }}>
            Upload a CSV file to begin analyzing your data with AI-powered insights.
          </p>
          <button className="btn-primary" onClick={() => router.push("/dashboard/upload")}>
            <Upload size={14} /> Upload CSV
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Data preview */}
          <div className="lg:col-span-2 card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Data Preview</h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{fileName}</p>
              </div>
              <button className="btn-ghost text-xs py-1.5 px-3" onClick={() => router.push("/dashboard/upload")}>
                Replace
              </button>
            </div>
            <div className="overflow-x-auto rounded-lg" style={{ border: "1px solid var(--border)" }}>
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)", borderBottom: "1px solid var(--border)" }}>
                    {csvHeaders.slice(0, 6).map(h => (
                      <th key={h} className="text-left px-3 py-2.5 font-medium" style={{ color: "var(--text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                    {csvHeaders.length > 6 && (
                      <th className="px-3 py-2.5 text-left" style={{ color: "var(--text-muted)" }}>
                        +{csvHeaders.length - 6} more
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {csvData.slice(0, 5).map((row, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-elevated)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      {csvHeaders.slice(0, 6).map(h => (
                        <td key={h} className="px-3 py-2.5 truncate max-w-[120px]" style={{ color: "var(--text-secondary)" }}>
                          {String(row[h] ?? "")}
                        </td>
                      ))}
                      {csvHeaders.length > 6 && <td className="px-3 py-2.5" style={{ color: "var(--text-muted)" }}>…</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {csvData.length > 5 && (
              <p className="text-xs mt-2 text-right" style={{ color: "var(--text-muted)" }}>
                Showing 5 of {csvData.length.toLocaleString()} rows
              </p>
            )}
          </div>

          {/* Quick actions + column info */}
          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors text-left"
                  style={{ background: "var(--bg-elevated)", color: "var(--text-primary)" }}
                  onClick={() => router.push("/dashboard/insights")}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--bg-elevated)")}>
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} style={{ color: "var(--accent)" }} />
                    Analyze with AI
                  </div>
                  <ChevronRight size={12} style={{ color: "var(--text-muted)" }} />
                </button>
                <button className="w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors text-left"
                  style={{ background: "var(--bg-elevated)", color: "var(--text-primary)" }}
                  onClick={() => router.push("/dashboard/upload")}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--bg-elevated)")}>
                  <div className="flex items-center gap-2">
                    <Upload size={13} style={{ color: "var(--jade)" }} />
                    Upload New CSV
                  </div>
                  <ChevronRight size={12} style={{ color: "var(--text-muted)" }} />
                </button>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Columns Detected</h3>
              <div className="space-y-1.5">
                {csvHeaders.slice(0, 8).map(col => {
                  const isNum = numericCols.includes(col);
                  return (
                    <div key={col} className="flex items-center justify-between">
                      <span className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>{col}</span>
                      <span className="tag ml-2 shrink-0"
                        style={{
                          background: isNum ? "var(--jade-muted)" : "var(--accent-muted)",
                          color: isNum ? "var(--jade)" : "var(--accent)"
                        }}>
                        {isNum ? "num" : "cat"}
                      </span>
                    </div>
                  );
                })}
                {csvHeaders.length > 8 && (
                  <p className="text-xs pt-1" style={{ color: "var(--text-muted)" }}>+{csvHeaders.length - 8} more columns</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent analyses */}
      {analyses.length > 0 && (
        <div className="mt-6 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Recent Analyses</h3>
            <button className="btn-ghost text-xs py-1.5 px-3" onClick={() => router.push("/dashboard/insights")}>
              View all <ChevronRight size={10} />
            </button>
          </div>
          <div className="space-y-2">
            {analyses.slice(0, 3).map(a => (
              <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg"
                style={{ background: "var(--bg-elevated)" }}>
                <BarChart2 size={13} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <div className="min-w-0">
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>&ldquo;{a.query}&rdquo;</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>{a.insight}</p>
                </div>
                <span className="tag shrink-0" style={{ background: "var(--bg-hover)", color: "var(--text-muted)" }}>
                  {a.chartType}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
    </>
  );
}
