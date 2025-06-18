// src/app/api/toggle-voting/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const discordId = request.cookies.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    const result = await query(
      "SELECT setting_value FROM site_settings WHERE setting_name = $1",
      ["voting_enabled"]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Voting setting not found" }, { status: 500 });
    }

    const currentValue = result.rows[0].setting_value;
    const newValue = !currentValue;

    await query(
      "UPDATE site_settings SET setting_value = $1, updated_at = CURRENT_TIMESTAMP WHERE setting_name = $2",
      [newValue, "voting_enabled"]
    );

    return NextResponse.json({ message: `Voting ${newValue ? "enabled" : "disabled"} successfully`, votingEnabled: newValue }, { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } });
  } catch (error) {
    console.error("Error toggling voting:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}