"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BarChart2, Sparkles, ArrowRight, Eye, EyeOff } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = localStorage.getItem("dw_user");
    if (user) router.push("/dashboard");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill all fields."); return; }
    if (mode === "signup" && !name) { setError("Please enter your name."); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const user = { email, name: mode === "signup" ? name : email.split("@")[0], createdAt: Date.now() };
    localStorage.setItem("dw_user", JSON.stringify(user));
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-base)" }}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] p-16 relative overflow-hidden"
        style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}>
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Glowing orb */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--accent)" }}>
              <BarChart2 size={18} color="#0e0d0c" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>DataWise</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <p className="text-sm font-medium mb-3" style={{ color: "var(--accent)", fontFamily: "var(--font-mono)" }}>// AI-POWERED ANALYTICS</p>
            <h1 className="text-5xl leading-[1.1] font-light mb-6" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
              Turn your data into<br />
              <em className="not-italic" style={{ color: "var(--accent)" }}>clear answers</em>
            </h1>
            <p className="text-base leading-relaxed max-w-sm" style={{ color: "var(--text-secondary)" }}>
              Upload any CSV, ask questions in plain English, and get instant charts with AI-generated insights.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { q: "Top 5 products by revenue?", a: "Bar chart generated with insights" },
              { q: "Show monthly sales trend", a: "Line chart with 20% growth noted" },
              { q: "Which region leads in sales?", a: "Pie chart + regional breakdown" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
                <Sparkles size={14} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>&ldquo;{item.q}&rdquo;</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>→ {item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs" style={{ color: "var(--text-muted)" }}>© 2025 DataWise. Built for analysts who move fast.</p>
      </div>

      {/* Right panel — auth form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--accent)" }}>
              <BarChart2 size={15} color="#0e0d0c" strokeWidth={2.5} />
            </div>
            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>DataWise</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
              {mode === "login" ? "Welcome back" : "Create account"}
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {mode === "login" ? "Sign in to your workspace" : "Start analyzing your data in seconds"}
            </p>
          </div>

          {/* Demo hint */}
          <div className="mb-6 p-3 rounded-lg" style={{ background: "var(--jade-muted)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <p className="text-xs" style={{ color: "var(--jade)" }}>
              <strong>Demo mode:</strong> Enter any email & password to continue. No real auth required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Full name</label>
                <input className="input-field" placeholder="Alex Chen" value={name} onChange={e => setName(e.target.value)} />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
              <input className="input-field" type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Password</label>
              <div className="relative">
                <input className="input-field pr-10" type={showPw ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }}>
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs" style={{ color: "var(--rose)" }}>{error}</p>}

            <button type="submit" className="btn-primary w-full justify-center mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                  {mode === "login" ? "Signing in…" : "Creating account…"}
                </span>
              ) : (
                <>
                  {mode === "login" ? "Sign in" : "Get started"}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
              className="font-medium hover:underline" style={{ color: "var(--accent)" }}>
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
