import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-base)" }}>
      <div className="text-center">
        <p className="text-7xl font-light mb-4" style={{ fontFamily: "var(--font-display)", color: "var(--accent)", opacity: 0.4 }}>404</p>
        <h1 className="text-xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Page not found</h1>
        <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>This page doesn&apos;t exist or has been moved.</p>
        <Link href="/dashboard" className="btn-primary inline-flex">← Back to Dashboard</Link>
      </div>
    </div>
  );
}
