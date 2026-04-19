import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { chartData, columns, query, format = "csv" } = await req.json();

    if (!chartData || !columns) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    if (format === "csv") {
      const headers = Object.keys(chartData[0] ?? {});
      const rows = [
        headers.join(","),
        ...chartData.map((row: Record<string, string | number>) =>
          headers.map(h => {
            const val = String(row[h] ?? "");
            return val.includes(",") ? `"${val}"` : val;
          }).join(",")
        ),
      ];
      const csv = rows.join("\n");

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="datawise-export-${Date.now()}.csv"`,
        },
      });
    }

    if (format === "json") {
      return new NextResponse(JSON.stringify({ query, columns, data: chartData }, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="datawise-export-${Date.now()}.json"`,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
