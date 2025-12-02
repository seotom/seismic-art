// src/app/api/set-legend/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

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

    const { error } = await supabaseAdmin
      .from("artworks")
      .update({ is_legend: setLegend })
      .in("id", ids);

    if (error) {
      console.error("Error setting legend status:", error);
      return NextResponse.json({ error: "Failed to update legend status" }, { status: 500 });
    }

    return NextResponse.json({ message: `Artworks ${setLegend ? "set as legends" : "removed from legends"}` });
  } catch (error) {
    const action = setLegend !== undefined ? (setLegend ? "setting" : "removing") : "processing";
    console.error(`Error ${action} artworks as legends:`, error);
    return NextResponse.json({ error: `Failed to ${action} artworks as legends` }, { status: 500 });
  }
}
