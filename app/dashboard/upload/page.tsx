"use client";

import { useCallback, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { Upload, FileText, CheckCircle, AlertCircle, X, ArrowRight, Download } from "lucide-react";
import { useApp, ParsedRow } from "@/components/AppContext";
import { detectNumericColumns, detectCategoricalColumns } from "@/lib/dataProcessing";

const SAMPLE_CSV = `product,region,month,sales,units,cost
Laptop Pro,North,Jan,45000,30,32000
Laptop Pro,South,Jan,38000,25,27000
Tablet X,North,Jan,22000,44,14000
Tablet X,South,Jan,18000,36,12000
Phone Ultra,North,Jan,67000,100,45000
Phone Ultra,South,Jan,71000,108,48000
Laptop Pro,North,Feb,52000,35,37000
Laptop Pro,South,Feb,41000,27,29000
Tablet X,North,Feb,25000,50,16000
Tablet X,South,Feb,21000,42,14000
Phone Ultra,North,Feb,75000,112,50000
Phone Ultra,South,Feb,80000,120,54000
Laptop Pro,North,Mar,58000,38,41000
Laptop Pro,South,Mar,49000,32,35000
Tablet X,North,Mar,28000,56,18000
Tablet X,South,Mar,24000,48,16000
Phone Ultra,North,Mar,82000,123,55000
Phone Ultra,South,Mar,88000,132,59000`;

export default function UploadPage() {
  const { setCsvData, csvData, fileName } = useApp();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<{ headers: string[]; rows: ParsedRow[]; name: string } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const parseFile = useCallback((file: File) => {
    setError("");
    setLoading(true);
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      setError("Please upload a .csv file.");
      setLoading(false);
      return;
    }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (result) => {
        setLoading(false);
        if (!result.data.length) {
          setError("CSV appears to be empty.");
          return;
        }
        const headers = result.meta.fields ?? [];
        const rows = result.data as ParsedRow[];
        setPreview({ headers, rows, name: file.name });
      },
      error: (err) => {
        setLoading(false);
        setError(`Parse error: ${err.message}`);
      },
    });
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) parseFile(file);
  }, [parseFile]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) parseFile(file);
  };

  const loadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const file = new File([blob], "sample_sales.csv", { type: "text/csv" });
    parseFile(file);
  };

  const confirmUpload = () => {
    if (!preview) return;
    setCsvData(preview.rows, preview.headers, preview.name);
    router.push("/dashboard/insights");
  };

  const numericCols = preview ? detectNumericColumns(preview.rows) : [];
  const categoricalCols = preview ? detectCategoricalColumns(preview.rows) : [];

  return (
    <div className="max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: "0.05s", opacity: 0, animationFillMode: "forwards" }}>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1" style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Upload Data
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Upload a CSV file to analyze with AI
        </p>
      </div>

      {!preview ? (
        <>
          {/* Drop zone */}
          <div
            className={`relative rounded-2xl p-12 text-center cursor-pointer transition-all mb-4 ${dragging ? "scale-[1.01]" : ""}`}
            style={{
              border: `2px dashed ${dragging ? "var(--accent)" : "var(--border-light)"}`,
              background: dragging ? "var(--accent-muted)" : "var(--bg-surface)",
              boxShadow: dragging ? "0 0 0 4px var(--accent-muted)" : "none",
            }}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}>
            <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={onFileChange} />

            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: dragging ? "var(--accent)" : "var(--bg-elevated)" }}>
              {loading
                ? <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" style={{ color: "var(--accent)" }} />
                : <Upload size={22} style={{ color: dragging ? "#0e0d0c" : "var(--accent)" }} />}
            </div>

            <p className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>
              {loading ? "Parsing CSV…" : "Drop your CSV here, or click to browse"}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Supports .csv files up to 50MB</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg mb-4"
              style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)" }}>
              <AlertCircle size={14} style={{ color: "var(--rose)" }} />
              <p className="text-sm" style={{ color: "var(--rose)" }}>{error}</p>
            </div>
          )}

          {/* Sample data */}
          <div className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>No CSV? Try sample data</h3>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  Load a sample sales dataset with products, regions, and monthly data.
                </p>
              </div>
              <button className="btn-ghost text-xs shrink-0 ml-4" onClick={loadSample}>
                <Download size={12} /> Load Sample
              </button>
            </div>
          </div>

          {/* Existing data reminder */}
          {csvData.length > 0 && (
            <div className="mt-4 p-4 rounded-xl flex items-center gap-3"
              style={{ background: "var(--jade-muted)", border: "1px solid rgba(16,185,129,0.2)" }}>
              <CheckCircle size={14} style={{ color: "var(--jade)" }} />
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "var(--jade)" }}>{fileName} is currently loaded</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{csvData.length.toLocaleString()} rows · Upload a new file to replace</p>
              </div>
              <button className="btn-ghost text-xs py-1.5 px-3" onClick={() => router.push("/dashboard/insights")}>
                Analyze <ArrowRight size={10} />
              </button>
            </div>
          )}
        </>
      ) : (
        /* Preview panel */
        <div className="space-y-4">
          {/* File info */}
          <div className="card p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "var(--jade-muted)" }}>
              <FileText size={18} style={{ color: "var(--jade)" }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{preview.name}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {preview.rows.length.toLocaleString()} rows · {preview.headers.length} columns
              </p>
            </div>
            <button onClick={() => setPreview(null)} style={{ color: "var(--text-muted)" }}
              className="hover:opacity-70 transition-opacity">
              <X size={15} />
            </button>
          </div>

          {/* Column analysis */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Column Analysis</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl" style={{ background: "var(--jade-muted)", border: "1px solid rgba(16,185,129,0.15)" }}>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--jade)" }}>Numeric ({numericCols.length})</p>
                <div className="flex flex-wrap gap-1">
                  {numericCols.map(c => (
                    <span key={c} className="tag" style={{ background: "rgba(16,185,129,0.15)", color: "var(--jade)" }}>{c}</span>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl" style={{ background: "var(--accent-muted)", border: "1px solid rgba(229,181,35,0.15)" }}>
                <p className="text-xs font-medium mb-2" style={{ color: "var(--accent)" }}>Categorical ({categoricalCols.length})</p>
                <div className="flex flex-wrap gap-1">
                  {categoricalCols.map(c => (
                    <span key={c} className="tag" style={{ background: "rgba(229,181,35,0.1)", color: "var(--accent)" }}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Table preview */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Data Preview (first 5 rows)</h3>
            <div className="overflow-x-auto rounded-lg" style={{ border: "1px solid var(--border)" }}>
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)", borderBottom: "1px solid var(--border)" }}>
                    {preview.headers.map(h => (
                      <th key={h} className="text-left px-3 py-2.5 font-medium whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.slice(0, 5).map((row, i) => (
                    <tr key={i} style={{ borderBottom: i < 4 ? "1px solid var(--border)" : "none" }}>
                      {preview.headers.map(h => (
                        <td key={h} className="px-3 py-2.5 whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
                          {String(row[h] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button className="btn-ghost flex-1 justify-center" onClick={() => setPreview(null)}>Cancel</button>
            <button className="btn-primary flex-1 justify-center" onClick={confirmUpload}>
              <CheckCircle size={14} /> Confirm & Analyze
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
