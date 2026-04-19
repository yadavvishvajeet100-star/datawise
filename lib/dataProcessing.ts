import type { ParsedRow } from "@/components/AppContext";

export function filterData(data: ParsedRow[], column: string, value: string | number): ParsedRow[] {
  return data.filter(row => String(row[column]).toLowerCase() === String(value).toLowerCase());
}

export function groupBy(data: ParsedRow[], column: string): Record<string, ParsedRow[]> {
  return data.reduce((acc, row) => {
    const key = String(row[column] ?? "Unknown");
    acc[key] = acc[key] ? [...acc[key], row] : [row];
    return acc;
  }, {} as Record<string, ParsedRow[]>);
}

export function calculateSum(data: ParsedRow[], column: string): number {
  return data.reduce((sum, row) => {
    const val = parseFloat(String(row[column] ?? 0));
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
}

export function calculateAverage(data: ParsedRow[], column: string): number {
  if (!data.length) return 0;
  return calculateSum(data, column) / data.length;
}

export function sortData(data: ParsedRow[], column: string, direction: "asc" | "desc" = "desc"): ParsedRow[] {
  return [...data].sort((a, b) => {
    const av = parseFloat(String(a[column]));
    const bv = parseFloat(String(b[column]));
    if (!isNaN(av) && !isNaN(bv)) return direction === "desc" ? bv - av : av - bv;
    return direction === "desc"
      ? String(b[column]).localeCompare(String(a[column]))
      : String(a[column]).localeCompare(String(b[column]));
  });
}

export interface StructuredQuery {
  operation: "top" | "bottom" | "trend" | "distribution" | "compare" | "sum" | "average" | "filter";
  column: string;
  metric: string;
  limit?: number;
  filter?: { column: string; value: string };
  chartType?: "bar" | "line" | "pie";
}

export function processQuery(data: ParsedRow[], query: StructuredQuery): {
  chartData: Array<Record<string, string | number>>;
  insight: string;
  columns: { x: string; y: string };
} {
  const { operation, column, metric, limit = 10 } = query;
  const groups = groupBy(data, column);

  let chartData: Array<Record<string, string | number>> = [];
  let insight = "";
  const cols = { x: column, y: metric };

  if (operation === "top" || operation === "bottom" || operation === "compare") {
    const aggregated = Object.entries(groups).map(([key, rows]) => ({
      [column]: key,
      [metric]: Math.round(calculateSum(rows, metric) * 100) / 100,
    }));
    const sorted = sortData(aggregated, metric, operation === "bottom" ? "asc" : "desc");
    chartData = sorted.slice(0, limit);
    if (chartData.length > 0) {
      const top = chartData[0];
      const total = calculateSum(aggregated, metric);
      const topPct = total > 0 ? Math.round((Number(top[metric]) / total) * 100) : 0;
      insight = `"${top[column]}" leads with ${formatNum(Number(top[metric]))} in ${metric} (${topPct}% of total). ` +
        `${chartData.length} ${column}s shown out of ${Object.keys(groups).length} total.`;
    }
  } else if (operation === "trend") {
    // Assume column is date-like; aggregate by it
    const aggregated = Object.entries(groups).map(([key, rows]) => ({
      [column]: key,
      [metric]: Math.round(calculateSum(rows, metric) * 100) / 100,
    }));
    // Try to sort by date or string
    chartData = aggregated.sort((a, b) => String(a[column]).localeCompare(String(b[column])));
    if (chartData.length >= 2) {
      const first = Number(chartData[0][metric]);
      const last = Number(chartData[chartData.length - 1][metric]);
      const change = first > 0 ? Math.round(((last - first) / first) * 100) : 0;
      const dir = change >= 0 ? "increased" : "decreased";
      insight = `${metric} ${dir} by ${Math.abs(change)}% from ${chartData[0][column]} to ${chartData[chartData.length - 1][column]}. ` +
        `Peak: ${formatNum(Math.max(...chartData.map(d => Number(d[metric]))))} at ${chartData.reduce((a, b) => Number(a[metric]) > Number(b[metric]) ? a : b)[column]}.`;
    }
  } else if (operation === "distribution") {
    const aggregated = Object.entries(groups).map(([key, rows]) => ({
      [column]: key,
      [metric]: Math.round(calculateSum(rows, metric) * 100) / 100,
    }));
    chartData = sortData(aggregated, metric, "desc");
    const total = calculateSum(chartData, metric);
    const topTwo = chartData.slice(0, 2);
    const topTwoPct = total > 0 ? Math.round((topTwo.reduce((s, d) => s + Number(d[metric]), 0) / total) * 100) : 0;
    insight = `${chartData.length} ${column} segments. Top 2 account for ${topTwoPct}% of total ${metric}. ` +
      `Largest: "${topTwo[0]?.[column]}" at ${formatNum(Number(topTwo[0]?.[metric] ?? 0))}.`;
  } else if (operation === "sum" || operation === "average") {
    const fn = operation === "sum" ? calculateSum : calculateAverage;
    const aggregated = Object.entries(groups).map(([key, rows]) => ({
      [column]: key,
      [metric]: Math.round(fn(rows, metric) * 100) / 100,
    }));
    chartData = sortData(aggregated, metric, "desc");
    const overall = fn(data, metric);
    insight = `Overall ${operation} of ${metric}: ${formatNum(Math.round(overall * 100) / 100)}. ` +
      `Highest ${column}: "${chartData[0]?.[column]}" with ${operation} ${formatNum(Number(chartData[0]?.[metric] ?? 0))}.`;
  } else {
    // fallback
    const aggregated = Object.entries(groups).map(([key, rows]) => ({
      [column]: key,
      [metric]: Math.round(calculateSum(rows, metric) * 100) / 100,
    }));
    chartData = sortData(aggregated, metric, "desc").slice(0, limit);
    insight = `Showing ${chartData.length} results grouped by ${column}, measuring ${metric}.`;
  }

  return { chartData, insight, columns: cols };
}

function formatNum(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function inferChartType(operation: string): "bar" | "line" | "pie" {
  if (operation === "trend") return "line";
  if (operation === "distribution") return "pie";
  return "bar";
}

export function detectNumericColumns(data: ParsedRow[]): string[] {
  if (!data.length) return [];
  return Object.keys(data[0]).filter(col => {
    const vals = data.slice(0, 20).map(r => r[col]);
    const numeric = vals.filter(v => !isNaN(parseFloat(String(v))) && String(v).trim() !== "");
    return numeric.length > vals.length * 0.6;
  });
}

export function detectCategoricalColumns(data: ParsedRow[]): string[] {
  if (!data.length) return [];
  const numerics = new Set(detectNumericColumns(data));
  return Object.keys(data[0]).filter(col => !numerics.has(col));
}
