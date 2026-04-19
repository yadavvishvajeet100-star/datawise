"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const dismiss = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const icons = { success: CheckCircle, error: AlertCircle, info: Info };
  const colors = {
    success: { bg: "var(--jade-muted)", border: "rgba(16,185,129,0.25)", icon: "var(--jade)" },
    error: { bg: "rgba(244,63,94,0.1)", border: "rgba(244,63,94,0.25)", icon: "var(--rose)" },
    info: { bg: "var(--accent-muted)", border: "rgba(229,181,35,0.25)", icon: "var(--accent)" },
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map(t => {
          const Icon = icons[t.type];
          const c = colors[t.type];
          return (
            <div key={t.id}
              className="flex items-start gap-3 px-4 py-3 rounded-xl shadow-xl animate-fade-up"
              style={{
                background: c.bg, border: `1px solid ${c.border}`,
                opacity: 0, animationFillMode: "forwards",
                backdropFilter: "blur(12px)",
              }}>
              <Icon size={14} className="mt-0.5 shrink-0" style={{ color: c.icon }} />
              <p className="text-sm flex-1 leading-snug" style={{ color: "var(--text-primary)" }}>{t.message}</p>
              <button onClick={() => dismiss(t.id)} className="shrink-0"
                style={{ color: "var(--text-muted)" }}>
                <X size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
