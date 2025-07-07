// src/app/api/check-voting/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const result = await query(
      "SELECT setting_value FROM site_settings WHERE setting_name = $1",
      ["voting_enabled"]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Voting setting not found" }, { status: 500 });
    }

    const votingEnabled = result.rows[0].setting_value;
    return NextResponse.json({ votingEnabled }, { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } });
  } catch (error) {
    console.error("Error checking voting status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}