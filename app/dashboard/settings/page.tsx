"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Key, User, Palette, Trash2, Save, Eye, EyeOff,
  CheckCircle, LogOut, AlertTriangle, ChevronRight, ExternalLink
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { useToast } from "@/components/Toast";

interface UserData {
  name: string;
  email: string;
  createdAt?: number;
}

type Theme = "dark" | "darker";
type ChartColor = "gold" | "jade" | "violet" | "sky";

interface Prefs {
  defaultChartType: "bar" | "line" | "pie" | "auto";
  theme: Theme;
  chartColor: ChartColor;
  showInsightText: boolean;
  autoSuggest: boolean;
}

const DEFAULT_PREFS: Prefs = {
  defaultChartType: "auto",
  theme: "dark",
  chartColor: "gold",
  showInsightText: true,
  autoSuggest: true,
};

const CHART_COLORS: { id: ChartColor; label: string; hex: string }[] = [
  { id: "gold", label: "Gold", hex: "#e5b523" },
  { id: "jade", label: "Jade", hex: "#10b981" },
  { id: "violet", label: "Violet", hex: "#818cf8" },
  { id: "sky", label: "Sky", hex: "#38bdf8" },
];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <div className="mb-5">
        <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{title}</h3>
        {description && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid var(--border)" }}>
      <div>
        <p className="text-sm" style={{ color: "var(--text-primary)" }}>{label}</p>
        {description && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className="w-10 h-5 rounded-full relative transition-colors shrink-0 ml-4"
        style={{ background: checked ? "var(--accent)" : "var(--bg-hover)", border: "1px solid var(--border-light)" }}>
        <span className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
          style={{ background: checked ? "#0e0d0c" : "var(--text-muted)", left: checked ? "calc(100% - 18px)" : "1px" }} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { clearData, csvData, fileName } = useApp();
  const { toast } = useToast();

  const [user, setUser] = useState<UserData>({ name: "", email: "" });
  const [editName, setEditName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("dw_user");
    if (u) {
      const parsed = JSON.parse(u);
      setUser(parsed);
      setEditName(parsed.name ?? "");
    }
    const key = localStorage.getItem("dw_openai_key") ?? "";
    setApiKey(key);
    const savedPrefs = localStorage.getItem("dw_prefs");
    if (savedPrefs) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(savedPrefs) });
  }, []);

  const saveProfile = () => {
    const updated = { ...user, name: editName.trim() || user.name };
    localStorage.setItem("dw_user", JSON.stringify(updated));
    setUser(updated);
    toast("Profile updated", "success");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem("dw_openai_key", apiKey.trim());
      toast("API key saved", "success");
    } else {
      localStorage.removeItem("dw_openai_key");
      toast("API key removed", "info");
    }
  };

  const savePrefs = (newPrefs: Prefs) => {
    setPrefs(newPrefs);
    localStorage.setItem("dw_prefs", JSON.stringify(newPrefs));
    toast("Preferences saved", "success");
  };

  const handleClearData = () => {
    clearData();
    toast("All data cleared", "info");
  };

  const logout = () => {
    localStorage.removeItem("dw_user");
    router.push("/");
  };

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Recently";

  const maskedKey = apiKey.length > 8
    ? apiKey.slice(0, 7) + "•".repeat(Math.min(apiKey.length - 11, 20)) + apiKey.slice(-4)
    : apiKey;

  return (
    <div className="max-w-2xl mx-auto animate-fade-up"
      style={{ animationDelay: "0.05s", opacity: 0, animationFillMode: "forwards" }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Settings
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Manage your account, API keys, and preferences
        </p>
      </div>

      <div className="space-y-4">
        {/* Profile */}
        <Section title="Profile" description="Your account information">
          <div className="flex items-center gap-4 mb-5 p-4 rounded-xl"
            style={{ background: "var(--bg-elevated)" }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0"
              style={{ background: "var(--accent-muted)", color: "var(--accent)" }}>
              {user.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{user.name}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>{user.email}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Member since {memberSince}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Display name
              </label>
              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder="Your name"
                  onKeyDown={e => e.key === "Enter" && saveProfile()}
                />
                <button className="btn-primary shrink-0" onClick={saveProfile}>
                  {saved ? <CheckCircle size={14} /> : <Save size={14} />}
                  {saved ? "Saved" : "Save"}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Email address
              </label>
              <input
                className="input-field opacity-60 cursor-not-allowed"
                value={user.email}
                disabled
                title="Email cannot be changed in demo mode"
              />
            </div>
          </div>
        </Section>

        {/* API Key */}
        <Section title="OpenAI API Key" description="Required for AI-powered analysis. Without it, the smart local parser is used.">
          <div className="p-3 rounded-xl mb-4 flex items-start gap-2"
            style={{ background: "var(--jade-muted)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <CheckCircle size={13} className="mt-0.5 shrink-0" style={{ color: "var(--jade)" }} />
            <p className="text-xs" style={{ color: "var(--jade)" }}>
              The app works without a key using the built-in query parser. Add your key for GPT-4o-mini powered analysis.
            </p>
          </div>

          <div className="flex gap-2 mb-3">
            <div className="relative flex-1">
              <Key size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <input
                className="input-field pl-9"
                type={showKey ? "text" : "password"}
                placeholder="sk-..."
                value={showKey ? apiKey : (apiKey ? maskedKey : "")}
                onChange={e => setApiKey(e.target.value)}
                onFocus={() => setShowKey(true)}
                onBlur={() => setShowKey(false)}
              />
            </div>
            <button className="btn-primary shrink-0" onClick={saveApiKey}>
              <Save size={14} /> Save
            </button>
          </div>

          <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: "var(--accent)" }}
            onMouseEnter={e => (e.currentTarget.style.opacity = "0.8")}
            onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
            Get an API key from OpenAI <ExternalLink size={11} />
          </a>
        </Section>

        {/* Analysis preferences */}
        <Section title="Analysis Preferences" description="Customize how DataWise processes and displays your data">
          <div className="space-y-1 mb-4">
            <Toggle
              checked={prefs.showInsightText}
              onChange={v => savePrefs({ ...prefs, showInsightText: v })}
              label="Show insight summaries"
              description="Display AI-generated text summaries above charts"
            />
            <Toggle
              checked={prefs.autoSuggest}
              onChange={v => savePrefs({ ...prefs, autoSuggest: v })}
              label="Query suggestions"
              description="Show example queries based on your dataset columns"
            />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
              Default chart type
            </label>
            <div className="flex gap-2 flex-wrap">
              {(["auto", "bar", "line", "pie"] as const).map(type => (
                <button key={type}
                  onClick={() => savePrefs({ ...prefs, defaultChartType: type })}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                  style={{
                    background: prefs.defaultChartType === type ? "var(--accent)" : "var(--bg-elevated)",
                    color: prefs.defaultChartType === type ? "#0e0d0c" : "var(--text-secondary)",
                    border: `1px solid ${prefs.defaultChartType === type ? "var(--accent)" : "var(--border)"}`,
                  }}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
              Accent color
            </label>
            <div className="flex gap-2">
              {CHART_COLORS.map(({ id, label, hex }) => (
                <button key={id}
                  onClick={() => savePrefs({ ...prefs, chartColor: id })}
                  title={label}
                  className="w-8 h-8 rounded-full transition-all flex items-center justify-center"
                  style={{
                    background: hex,
                    boxShadow: prefs.chartColor === id ? `0 0 0 2px var(--bg-base), 0 0 0 4px ${hex}` : "none",
                    transform: prefs.chartColor === id ? "scale(1.1)" : "scale(1)",
                  }}>
                  {prefs.chartColor === id && <CheckCircle size={14} color="#0e0d0c" />}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Data management */}
        <Section title="Data Management" description="Manage your currently loaded dataset">
          <div className="space-y-3">
            {csvData.length > 0 ? (
              <div className="flex items-center justify-between p-3 rounded-xl"
                style={{ background: "var(--bg-elevated)" }}>
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{fileName}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {csvData.length.toLocaleString()} rows loaded in session
                  </p>
                </div>
                <button className="btn-ghost text-xs py-1.5 px-3" onClick={handleClearData}
                  style={{ color: "var(--rose)", borderColor: "rgba(244,63,94,0.3)" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(244,63,94,0.1)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <Trash2 size={12} /> Clear data
                </button>
              </div>
            ) : (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No dataset currently loaded.</p>
            )}

            <div className="p-3 rounded-xl flex items-start gap-2"
              style={{ background: "rgba(229,181,35,0.06)", border: "1px solid rgba(229,181,35,0.12)" }}>
              <AlertTriangle size={13} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Data is stored in browser memory only. It is not uploaded to any server and is cleared when you close the tab.
              </p>
            </div>
          </div>
        </Section>

        {/* Danger zone */}
        <Section title="Account">
          <button onClick={logout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ background: "rgba(244,63,94,0.08)", color: "var(--rose)", border: "1px solid rgba(244,63,94,0.2)" }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(244,63,94,0.15)")}
            onMouseLeave={e => (e.currentTarget.style.background = "rgba(244,63,94,0.08)")}>
            <LogOut size={14} />
            Sign out of DataWise
          </button>
        </Section>
      </div>
    </div>
  );
}
