import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { query, headers, sampleData } = await req.json();

    if (!query || !headers) {
      return NextResponse.json({ error: "Missing query or headers" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // If no API key, use smart fallback parser
    if (!apiKey || apiKey === "your-openai-api-key-here") {
      const result = localQueryParser(query, headers, sampleData);
      return NextResponse.json(result);
    }

    const systemPrompt = `You are a data analysis assistant. Given a natural language query and CSV column names, return ONLY a valid JSON object with this exact structure:
{
  "operation": "top" | "bottom" | "trend" | "distribution" | "compare" | "sum" | "average" | "filter",
  "column": "<categorical column to group by>",
  "metric": "<numeric column to measure>",
  "limit": <number, default 10>,
  "chartType": "bar" | "line" | "pie"
}

Rules:
- "top"/"bottom": rank items by metric
- "trend": time-series analysis (use line chart)
- "distribution": show proportions (use pie chart)
- "compare"/"sum"/"average": aggregate metrics by category
- Choose column from the categorical columns, metric from numeric columns
- chartType: line for trends, pie for distribution/percentages, bar for everything else
Return ONLY valid JSON, no explanation.`;

    const userMsg = `CSV columns: ${headers.join(", ")}
Sample values: ${JSON.stringify(sampleData?.slice(0, 3) ?? [])}
Query: "${query}"`;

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
        temperature: 0,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("OpenAI error:", err);
      // Fallback to local parser
      const result = localQueryParser(query, headers, sampleData);
      return NextResponse.json(result);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? "{}";

    try {
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      return NextResponse.json(parsed);
    } catch {
      const result = localQueryParser(query, headers, sampleData);
      return NextResponse.json(result);
    }
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}

// Smart local fallback parser (no AI needed for demo)
function localQueryParser(
  query: string,
  headers: string[],
  sampleData?: Record<string, string | number>[]
) {
  const q = query.toLowerCase();

  // Detect numeric vs categorical columns
  const numericCols: string[] = [];
  const categoricalCols: string[] = [];

  if (sampleData && sampleData.length > 0) {
    for (const col of headers) {
      const vals = sampleData.slice(0, 10).map(r => r[col]);
      const numeric = vals.filter(v => !isNaN(parseFloat(String(v))) && String(v).trim() !== "");
      if (numeric.length > vals.length * 0.5) numericCols.push(col);
      else categoricalCols.push(col);
    }
  } else {
    // Guess from names
    for (const col of headers) {
      const c = col.toLowerCase();
      if (/sale|revenue|amount|price|cost|profit|qty|quantity|count|total|value|score|rate|num/i.test(c)) {
        numericCols.push(col);
      } else {
        categoricalCols.push(col);
      }
    }
  }

  const metricCol = numericCols[0] ?? headers[headers.length - 1];
  const groupCol = categoricalCols[0] ?? headers[0];

  // Detect time column
  const timeCol = headers.find(h =>
    /date|month|year|time|period|week|quarter|day/i.test(h)
  );

  // Detect region/geo column
  const geoCol = headers.find(h =>
    /region|country|city|state|location|area|zone/i.test(h)
  );

  // Detect product column
  const productCol = headers.find(h =>
    /product|item|category|name|sku|brand/i.test(h)
  );

  // Determine operation
  let operation: string;
  let column = groupCol;
  let limit = 10;
  let chartType: "bar" | "line" | "pie" = "bar";

  if (/trend|over time|monthly|weekly|daily|yearly|growth|time series/i.test(q)) {
    operation = "trend";
    column = timeCol ?? groupCol;
    chartType = "line";
  } else if (/distribut|breakdown|proportion|share|percent|pie/i.test(q)) {
    operation = "distribution";
    chartType = "pie";
  } else if (/average|avg|mean/i.test(q)) {
    operation = "average";
  } else if (/total|sum/i.test(q)) {
    operation = "sum";
  } else if (/bottom|worst|lowest|least/i.test(q)) {
    operation = "bottom";
    limit = parseInt(q.match(/\d+/)?.[0] ?? "5");
  } else if (/top|best|highest|most|leading/i.test(q)) {
    operation = "top";
    limit = parseInt(q.match(/\d+/)?.[0] ?? "5");
  } else if (/region|country|city|location|area/i.test(q)) {
    operation = "top";
    column = geoCol ?? groupCol;
  } else if (/product|item|category/i.test(q)) {
    operation = "top";
    column = productCol ?? groupCol;
    limit = parseInt(q.match(/\d+/)?.[0] ?? "5");
  } else {
    operation = "top";
    limit = parseInt(q.match(/\d+/)?.[0] ?? "10");
  }

  return {
    operation,
    column,
    metric: metricCol,
    limit: isNaN(limit) ? 10 : limit,
    chartType,
  };
}
