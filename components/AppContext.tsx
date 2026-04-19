"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export type ParsedRow = Record<string, string | number>;

export interface AnalysisResult {
  id: string;
  query: string;
  chartType: "bar" | "line" | "pie";
  chartData: Array<Record<string, string | number>>;
  insight: string;
  columns: { x: string; y: string };
  createdAt: number;
}

interface AppState {
  csvData: ParsedRow[];
  csvHeaders: string[];
  fileName: string;
  analyses: AnalysisResult[];
  setCsvData: (data: ParsedRow[], headers: string[], name: string) => void;
  addAnalysis: (a: AnalysisResult) => void;
  clearData: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [csvData, setCsvDataRaw] = useState<ParsedRow[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);

  const setCsvData = (data: ParsedRow[], headers: string[], name: string) => {
    setCsvDataRaw(data);
    setCsvHeaders(headers);
    setFileName(name);
    setAnalyses([]);
  };

  const addAnalysis = (a: AnalysisResult) => {
    setAnalyses(prev => [a, ...prev]);
  };

  const clearData = () => {
    setCsvDataRaw([]);
    setCsvHeaders([]);
    setFileName("");
    setAnalyses([]);
  };

  return (
    <AppContext.Provider value={{ csvData, csvHeaders, fileName, analyses, setCsvData, addAnalysis, clearData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
