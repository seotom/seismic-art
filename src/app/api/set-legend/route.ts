// src/app/api/set-legend/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  let setLegend: boolean | undefined;
  try {
    const { ids, setLegend: setLegendValue } = await request.json();
    setLegend = setLegendValue;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "Artwork IDs must be a non-empty array" }, { status: 400 });
    }

    if (typeof setLegend !== "boolean") {
      return NextResponse.json({ error: "setLegend must be a boolean" }, { status: 400 });
    }

    await query(
      "UPDATE artworks SET is_legend = $1 WHERE id = ANY($2)",
      [setLegend, ids]
    );

    return NextResponse.json({ message: `Artworks ${setLegend ? "set as legends" : "removed from legends"}` });
  } catch (error) {
    const action = setLegend !== undefined ? (setLegend ? "setting" : "removing") : "processing";
    console.error(`Error ${action} artworks as legends:`, error);
    return NextResponse.json({ error: `Failed to ${action} artworks as legends` }, { status: 500 });
  }
}