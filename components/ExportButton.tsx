"use client";

import { useState } from "react";
import { Download, ChevronDown } from "lucide-react";
import { useToast } from "@/components/Toast";
import { AnalysisResult } from "@/components/AppContext";

interface ExportButtonProps {
  analysis: AnalysisResult;
}

export default function ExportButton({ analysis }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const exportData = async (format: "csv" | "json") => {
    setOpen(false);
    setLoading(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chartData: analysis.chartData,
          columns: analysis.columns,
          query: analysis.query,
          format,
        }),
      });

      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `datawise-${analysis.query.slice(0, 20).replace(/\s+/g, "-")}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast(`Exported as .${format}`, "success");
    } catch {
      toast("Export failed", "error");
    } finally {
      setLoading(false);
    }
  };

  // Also support PNG-style export via canvas (chart screenshot)
  const copyInsight = () => {
    setOpen(false);
    const text = `"${analysis.query}"\n\n${analysis.insight}\n\nData (${analysis.chartData.length} points):\n${
      analysis.chartData.map(row => Object.entries(row).map(([k, v]) => `${k}: ${v}`).join(", ")).join("\n")
    }`;
    navigator.clipboard.writeText(text).then(() => toast("Copied to clipboard", "success"));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
        style={{
          background: "var(--bg-elevated)",
          color: "var(--text-secondary)",
          border: "1px solid var(--border)",
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--border-light)")}
        onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
        {loading
          ? <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
          : <Download size={11} />}
        Export
        <ChevronDown size={10} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-1.5 z-20 rounded-xl overflow-hidden shadow-xl"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-light)", minWidth: 160 }}>
            {[
              { label: "Export as CSV", format: "csv" as const, desc: "Spreadsheet compatible" },
              { label: "Export as JSON", format: "json" as const, desc: "Developer friendly" },
            ].map(({ label, format, desc }) => (
              <button key={format}
                onClick={() => exportData(format)}
                className="w-full flex flex-col px-4 py-3 text-left transition-colors"
                style={{ borderBottom: "1px solid var(--border)" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <span className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>{label}</span>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{desc}</span>
              </button>
            ))}
            <button
              onClick={copyInsight}
              className="w-full flex flex-col px-4 py-3 text-left transition-colors"
              onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              <span className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>Copy as text</span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>Query + insight + data</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
