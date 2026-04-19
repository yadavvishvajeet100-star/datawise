import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataWise — AI Data Analyst",
  description: "Upload CSV, ask questions, get AI-powered charts and insights.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
