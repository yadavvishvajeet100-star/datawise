"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart2, Upload, Sparkles, ChevronRight, X, CheckCircle } from "lucide-react";

const STEPS = [
  {
    icon: Upload,
    title: "Upload your CSV",
    description: "Drag and drop any CSV file — sales data, survey results, analytics exports. We'll auto-detect columns and data types.",
    tip: "No CSV? Load our sample dataset to explore instantly.",
  },
  {
    icon: Sparkles,
    title: "Ask questions in plain English",
    description: "Type queries like \"Top 5 products by revenue\" or \"Show monthly trend\" — no SQL or formulas needed.",
    tip: "DataWise suggests queries based on your specific columns.",
  },
  {
    icon: BarChart2,
    title: "Get charts + insights",
    description: "Instantly get the right chart type (bar, line, pie) with an AI-written summary of key findings.",
    tip: "Export any result as CSV, JSON, or copy it to clipboard.",
  },
];

export default function OnboardingModal() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem("dw_onboarded");
    if (!seen) setVisible(true);
  }, []);

  const finish = () => {
    localStorage.setItem("dw_onboarded", "1");
    setVisible(false);
  };

  const goUpload = () => {
    finish();
    router.push("/dashboard/upload");
  };

  if (!visible) return null;

  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-light)", opacity: 0, animationFillMode: "forwards" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "var(--accent)" }}>
              <BarChart2 size={13} color="#0e0d0c" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Welcome to DataWise</span>
          </div>
          <button onClick={finish} style={{ color: "var(--text-muted)" }}
            className="hover:opacity-70 transition-opacity">
            <X size={15} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex gap-1.5 px-6 pt-5">
          {STEPS.map((_, i) => (
            <div key={i} className="h-1 rounded-full flex-1 transition-all"
              style={{ background: i <= step ? "var(--accent)" : "var(--border-light)" }} />
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
            style={{ background: "var(--accent-muted)" }}>
            <Icon size={22} style={{ color: "var(--accent)" }} />
          </div>
          <h2 className="text-xl font-semibold mb-2"
            style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
            {current.title}
          </h2>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            {current.description}
          </p>
          <div className="flex items-start gap-2 p-3 rounded-xl"
            style={{ background: "var(--bg-elevated)" }}>
            <CheckCircle size={13} className="mt-0.5 shrink-0" style={{ color: "var(--jade)" }} />
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>{current.tip}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 pb-6">
          <button onClick={finish} className="text-xs" style={{ color: "var(--text-muted)" }}>
            Skip tour
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button className="btn-ghost text-xs py-2 px-3" onClick={() => setStep(step - 1)}>
                Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button className="btn-primary" onClick={() => setStep(step + 1)}>
                Next <ChevronRight size={13} />
              </button>
            ) : (
              <button className="btn-primary" onClick={goUpload}>
                Get started <ChevronRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
