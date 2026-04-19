"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  BarChart2, Upload, Lightbulb, LayoutDashboard, Columns,
  LogOut, ChevronRight, Menu, X, Settings, Keyboard
} from "lucide-react";
import { AppProvider } from "@/components/AppContext";
import { ToastProvider } from "@/components/Toast";
import KeyboardShortcutsHelp from "@/components/KeyboardShortcutsHelp";

const NAV = [
  { href: "/dashboard",          icon: LayoutDashboard, label: "Dashboard"   },
  { href: "/dashboard/upload",   icon: Upload,          label: "Upload Data" },
  { href: "/dashboard/insights", icon: Lightbulb,       label: "Insights"    },
  { href: "/dashboard/settings", icon: Settings,        label: "Settings"    },
  { href: "/dashboard/compare",  icon: Columns,         label: "Compare"     },
];

function Sidebar({ mobile, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const router   = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const u = localStorage.getItem("dw_user");
    if (u) setUser(JSON.parse(u));
  }, []);

  return (
    <aside className="flex flex-col h-full"
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)", width: mobile ? "100%" : "220px" }}>
      <div className="flex items-center justify-between p-5 pb-6" style={{ borderBottom: "1px solid var(--border)" }}>
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--accent)" }}>
            <BarChart2 size={15} color="#0e0d0c" strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-sm tracking-tight" style={{ color: "var(--text-primary)" }}>DataWise</span>
        </Link>
        {mobile && <button onClick={onClose} style={{ color: "var(--text-muted)" }}><X size={16} /></button>}
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} onClick={onClose}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{ background: active ? "var(--accent-muted)" : "transparent", color: active ? "var(--accent)" : "var(--text-secondary)", borderLeft: active ? "2px solid var(--accent)" : "2px solid transparent" }}>
              <Icon size={15} strokeWidth={active ? 2.5 : 2} />
              {label}
              {active && <ChevronRight size={12} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-2">
        <div className="flex items-center gap-1.5 px-2 py-1.5" style={{ color: "var(--text-muted)" }}>
          <Keyboard size={11} />
          <span className="text-xs">Press <kbd className="px-1 py-0.5 rounded" style={{ background: "var(--bg-elevated)", fontFamily: "var(--font-mono)", fontSize: 10 }}>?</kbd> for shortcuts</span>
        </div>
      </div>

      <div className="p-3" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2.5 p-2 rounded-lg mb-1" style={{ background: "var(--bg-elevated)" }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{ background: "var(--accent-muted)", color: "var(--accent)" }}>
            {user?.name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>{user?.name}</p>
            <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
          </div>
        </div>
        <button onClick={() => { localStorage.removeItem("dw_user"); router.push("/"); }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-colors"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={e => (e.currentTarget.style.color = "var(--rose)")}
          onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}>
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </aside>
  );
}

function GlobalShortcuts() {
  const router = useRouter();
  useEffect(() => {
    let last = ""; let timer: ReturnType<typeof setTimeout>;
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      const k = e.key.toLowerCase();
      if (last === "g") {
        clearTimeout(timer); last = "";
        const map: Record<string, string> = { d: "/dashboard", u: "/dashboard/upload", i: "/dashboard/insights", s: "/dashboard/settings", c: "/dashboard/compare" };
        if (map[k]) router.push(map[k]);
      } else { last = k; clearTimeout(timer); timer = setTimeout(() => { last = ""; }, 1000); }
    };
    document.addEventListener("keydown", handler);
    return () => { document.removeEventListener("keydown", handler); clearTimeout(timer); };
  }, [router]);
  return null;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { if (!localStorage.getItem("dw_user")) router.push("/"); }, [router]);

  return (
    <AppProvider>
      <ToastProvider>
        <GlobalShortcuts />
        <KeyboardShortcutsHelp />
        <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-base)" }}>
          <div className="hidden md:flex shrink-0"><Sidebar /></div>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
              <div className="w-64"><Sidebar mobile onClose={() => setMobileOpen(false)} /></div>
              <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
            </div>
          )}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <div className="md:hidden flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-surface)" }}>
              <button onClick={() => setMobileOpen(true)} style={{ color: "var(--text-secondary)" }}><Menu size={18} /></button>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "var(--accent)" }}><BarChart2 size={12} color="#0e0d0c" strokeWidth={2.5} /></div>
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>DataWise</span>
              </div>
            </div>
            <main className="flex-1 overflow-y-auto p-5 md:p-8">{children}</main>
          </div>
        </div>
      </ToastProvider>
    </AppProvider>
  );
}
