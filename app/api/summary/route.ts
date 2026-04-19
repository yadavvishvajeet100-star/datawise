import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { headers, sampleData, rowCount } = await req.json();

    if (!headers || !sampleData) {
      return NextResponse.json({ error: "Missing headers or sampleData" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // Build column stats locally regardless of AI
    const columnStats = buildColumnStats(headers, sampleData);

    if (!apiKey || apiKey === "your-openai-api-key-here") {
      return NextResponse.json({
        summary: buildLocalSummary(headers, sampleData, rowCount, columnStats),
        columnStats,
        suggestions: buildSuggestions(headers, columnStats),
      });
    }

    const systemPrompt = `You are a data analyst assistant. Given CSV metadata, write a concise 2-3 sentence summary of what the dataset appears to contain and what kinds of analysis would be most valuable. Be specific, mention column names and data types. Keep it under 60 words.`;

    const userMsg = `Dataset: ${rowCount} rows, columns: ${headers.join(", ")}
Sample (3 rows): ${JSON.stringify(sampleData.slice(0, 3))}
Column stats: ${JSON.stringify(columnStats)}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMsg },
        ],
        temperature: 0.4,
        max_tokens: 120,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({
        summary: buildLocalSummary(headers, sampleData, rowCount, columnStats),
        columnStats,
        suggestions: buildSuggestions(headers, columnStats),
      });
    }

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content?.trim() ?? buildLocalSummary(headers, sampleData, rowCount, columnStats);

    return NextResponse.json({
      summary,
      columnStats,
      suggestions: buildSuggestions(headers, columnStats),
    });
  } catch (error) {
    console.error("Summary error:", error);
    return NextResponse.json({ error: "Summary generation failed" }, { status: 500 });
  }
}

interface ColStat {
  name: string;
  type: "numeric" | "categorical" | "date";
  uniqueValues: number;
  sampleValues: string[];
  min?: number;
  max?: number;
  avg?: number;
  nullCount: number;
}

function buildColumnStats(headers: string[], sampleData: Record<string, string | number>[]): ColStat[] {
  return headers.map(col => {
    const vals = sampleData.map(r => r[col]).filter(v => v !== null && v !== undefined && v !== "");
    const nullCount = sampleData.length - vals.length;
    const strVals = vals.map(v => String(v));
    const uniqueValues = new Set(strVals).size;

    // Detect type
    const numericVals = vals.map(v => parseFloat(String(v))).filter(v => !isNaN(v));
    const isNumeric = numericVals.length > vals.length * 0.7;
    const isDate = !isNumeric && strVals.some(v => /^\d{4}[-/]\d{2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i.test(v));

    const stat: ColStat = {
      name: col,
      type: isNumeric ? "numeric" : isDate ? "date" : "categorical",
      uniqueValues,
      sampleValues: Array.from(new Set(strVals)).slice(0, 5),
      nullCount,
    };

    if (isNumeric) {
      stat.min = Math.min(...numericVals);
      stat.max = Math.max(...numericVals);
      stat.avg = Math.round((numericVals.reduce((a, b) => a + b, 0) / numericVals.length) * 100) / 100;
    }

    return stat;
  });
}

function buildLocalSummary(headers: string[], sampleData: Record<string, string | number>[], rowCount: number, stats: ColStat[]): string {
  const numericCols = stats.filter(s => s.type === "numeric").map(s => s.name);
  const categoricalCols = stats.filter(s => s.type === "categorical").map(s => s.name);
  const dateCols = stats.filter(s => s.type === "date").map(s => s.name);

  let summary = `Dataset contains ${rowCount.toLocaleString()} rows across ${headers.length} columns.`;
  if (numericCols.length) summary += ` Numeric metrics: ${numericCols.slice(0, 3).join(", ")}.`;
  if (categoricalCols.length) summary += ` Categorical dimensions: ${categoricalCols.slice(0, 3).join(", ")}.`;
  if (dateCols.length) summary += ` Time dimension detected: ${dateCols[0]}.`;
  return summary;
}

function buildSuggestions(headers: string[], stats: ColStat[]): string[] {
  const suggestions: string[] = [];
  const numericCols = stats.filter(s => s.type === "numeric").map(s => s.name);
  const categoricalCols = stats.filter(s => s.type === "categorical").map(s => s.name);
  const dateCols = stats.filter(s => s.type === "date").map(s => s.name);

  const metric = numericCols[0];
  const cat = categoricalCols[0];
  const timeCol = dateCols[0];

  if (metric && cat) {
    suggestions.push(`Top 5 ${cat}s by ${metric}`);
    suggestions.push(`Compare ${metric} across ${cat}`);
    suggestions.push(`Average ${metric} by ${cat}`);
  }
  if (metric && timeCol) {
    suggestions.push(`Show ${metric} trend over ${timeCol}`);
    suggestions.push(`Monthly ${metric} breakdown`);
  }
  if (metric && categoricalCols.length > 1) {
    suggestions.push(`${metric} distribution by ${categoricalCols[1]}`);
  }
  if (metric) {
    suggestions.push(`Which ${cat || headers[0]} has highest ${metric}?`);
    suggestions.push(`Bottom 3 by ${metric}`);
  }

  return suggestions.slice(0, 6);
}
