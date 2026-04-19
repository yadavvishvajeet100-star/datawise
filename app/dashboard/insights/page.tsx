"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Send, Upload, BarChart2, TrendingUp, PieChart, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useApp, AnalysisResult } from "@/components/AppContext";
import DynamicChart from "@/components/DynamicChart";
import { processQuery, inferChartType } from "@/lib/dataProcessing";
import { useToast } from "@/components/Toast";
import DataSummary from "@/components/DataSummary";
import ExportButton from "@/components/ExportButton";
import QueryHistory, { saveToHistory } from "@/components/QueryHistory";
import { useInputShortcut } from "@/lib/useKeyboardShortcuts";

const EXAMPLE_QUERIES = [
  "Top 5 products by sales",
  "Show monthly sales trend",
  "Which region has highest sales?",
  "Sales distribution by category",
  "Average sales by region",
  "Bottom 3 performing products",
];

function AnalysisCard({ analysis, onDelete }: { analysis: AnalysisResult; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(true);
  const ChartIcon = analysis.chartType === "line" ? TrendingUp : analysis.chartType === "pie" ? PieChart : BarChart2;

  return (
    <div className="card animate-fade-up" style={{ animationFillMode: "forwards" }}>
      {/* Card header */}
      <div className="flex items-start justify-between p-5 pb-0">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ background: "var(--accent-muted)" }}>
            <ChartIcon size={14} style={{ color: "var(--accent)" }} />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              &ldquo;{analysis.query}&rdquo;
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="tag" style={{ background: "var(--bg-elevated)", color: "var(--text-muted)" }}>
                {analysis.chartType} chart
              </span>
              <span className="tag" style={{ background: "var(--bg-elevated)", color: "var(--text-muted)" }}>
                {analysis.chartData.length} data points
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <ExportButton analysis={analysis} />
          <button onClick={onDelete} className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--rose)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}>
            <Trash2 size={13} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-elevated)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-5 pt-4 space-y-4">
          {/* Insight text */}
          <div className="p-4 rounded-xl flex items-start gap-3"
            style={{ background: "var(--accent-muted)", border: "1px solid rgba(229,181,35,0.15)" }}>
            <Sparkles size={13} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {analysis.insight}
            </p>
          </div>

          {/* Chart */}
          <DynamicChart
            type={analysis.chartType}
            data={analysis.chartData}
            columns={analysis.columns}
            height={300}
          />

          {/* Data table (collapsible) */}
          <details className="group">
            <summary className="flex items-center gap-2 cursor-pointer text-xs py-2 select-none"
              style={{ color: "var(--text-muted)" }}>
              <span className="group-open:rotate-90 transition-transform inline-block">›</span>
              View raw data ({analysis.chartData.length} rows)
            </summary>
            <div className="mt-2 overflow-x-auto rounded-lg" style={{ border: "1px solid var(--border)" }}>
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)", borderBottom: "1px solid var(--border)" }}>
                    {Object.keys(analysis.chartData[0] ?? {}).map(k => (
                      <th key={k} className="text-left px-3 py-2 font-medium" style={{ color: "var(--text-secondary)" }}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analysis.chartData.map((row, i) => (
                    <tr key={i} style={{ borderBottom: i < analysis.chartData.length - 1 ? "1px solid var(--border)" : "none" }}>
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="px-3 py-2" style={{ color: "var(--text-secondary)" }}>{String(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

export default function InsightsPage() {
  const { csvData, csvHeaders, fileName, analyses, addAnalysis } = useApp();
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [localAnalyses, setLocalAnalyses] = useState<AnalysisResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K focuses the query input
  useInputShortcut("k", () => { inputRef.current?.focus(); inputRef.current?.select(); }, []);

  // Sync local from context
  useEffect(() => { setLocalAnalyses(analyses); }, [analyses]);

  const handleQuery = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || !csvData.length) return;
    setError("");
    setLoading(true);
    setQuery(trimmed);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          headers: csvHeaders,
          sampleData: csvData.slice(0, 10),
        }),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const structured = await res.json();

      if (structured.error) throw new Error(structured.error);

      // Validate columns exist
      if (!csvHeaders.includes(structured.column)) structured.column = csvHeaders[0];
      if (!csvHeaders.includes(structured.metric)) {
        // Pick first numeric-looking column
        const numericCol = csvHeaders.find(h => {
          const vals = csvData.slice(0, 5).map(r => r[h]);
          return vals.some(v => !isNaN(parseFloat(String(v))));
        });
        structured.metric = numericCol ?? csvHeaders[csvHeaders.length - 1];
      }

      const chartType = structured.chartType ?? inferChartType(structured.operation);
      const { chartData, insight, columns } = processQuery(csvData, structured);

      const analysis: AnalysisResult = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        query: trimmed,
        chartType,
        chartData,
        insight,
        columns,
        createdAt: Date.now(),
      };

      addAnalysis(analysis);
      saveToHistory({ query: trimmed, chartType, resultCount: chartData.length, createdAt: Date.now() });
      toast("Analysis complete!", "success");
      setQuery("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
      toast("Analysis failed. Try rephrasing your query.", "error");
    } finally {
      setLoading(false);
    }
  };

  const deleteAnalysis = (id: string) => {
    setLocalAnalyses(prev => prev.filter(a => a.id !== id));
  };

  if (!csvData.length) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 animate-fade-up"
        style={{ opacity: 0, animationFillMode: "forwards" }}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "var(--accent-muted)" }}>
          <Upload size={22} style={{ color: "var(--accent)" }} />
        </div>
        <h2 className="text-xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>No data loaded</h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          Upload a CSV file first, then come back here to run AI-powered analyses.
        </p>
        <button className="btn-primary" onClick={() => router.push("/dashboard/upload")}>
          <Upload size={14} /> Upload CSV
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: "0.05s", opacity: 0, animationFillMode: "forwards" }}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1" style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Insights
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Ask questions about <span style={{ color: "var(--accent)" }}>{fileName}</span> in plain English
        </p>
      </div>

      {/* Dataset summary */}
      <DataSummary
        csvData={csvData}
        csvHeaders={csvHeaders}
        onQuerySelect={(q) => handleQuery(q)}
      />

      {/* Query input */}
      <div className="card p-4 mb-6 sticky top-0 z-10" style={{ backdropFilter: "blur(12px)", background: "rgba(22,20,18,0.95)" }}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Sparkles size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--accent)" }} />
            <input
              ref={inputRef}
              className="input-field pl-9 pr-16"
              placeholder="Ask anything about your data… (⌘K)"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleQuery(query)}
              disabled={loading}
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-xs pointer-events-none"
              style={{ background: "var(--bg-hover)", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 10 }}>
              ↵
            </kbd>
          </div>
          <QueryHistory onReplay={(q) => handleQuery(q)} />
          <button className="btn-primary shrink-0" onClick={() => handleQuery(query)} disabled={loading || !query.trim()}>
            {loading
              ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              : <Send size={14} />}
          </button>
        </div>

        {/* Example queries */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EXAMPLE_QUERIES.map(q => (
            <button key={q}
              className="text-xs px-2.5 py-1 rounded-full transition-all"
              style={{
                background: "var(--bg-elevated)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border)",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
              onClick={() => handleQuery(q)}>
              {q}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl flex items-center gap-2"
          style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)" }}>
          <p className="text-sm" style={{ color: "var(--rose)" }}>{error}</p>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="card p-5 mb-4 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg shimmer" />
            <div className="space-y-1.5 flex-1">
              <div className="h-4 rounded shimmer" style={{ width: "60%" }} />
              <div className="h-3 rounded shimmer" style={{ width: "40%" }} />
            </div>
          </div>
          <div className="h-4 rounded shimmer mb-3" />
          <div className="h-3 rounded shimmer mb-4" style={{ width: "80%" }} />
          <div className="h-64 rounded-xl shimmer" />
        </div>
      )}

      {/* Analyses */}
      <div className="space-y-4">
        {localAnalyses.map(a => (
          <AnalysisCard key={a.id} analysis={a} onDelete={() => deleteAnalysis(a.id)} />
        ))}
      </div>

      {/* Empty state */}
      {!loading && localAnalyses.length === 0 && (
        <div className="text-center py-16">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: "var(--bg-elevated)" }}>
            <Sparkles size={18} style={{ color: "var(--text-muted)" }} />
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>Ask your first question</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Type a question above or click an example to get started
          </p>
        </div>
      )}
    </div>
  );
}
