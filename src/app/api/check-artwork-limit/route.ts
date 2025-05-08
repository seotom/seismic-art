// src/app/api/check-artwork-limit/route.ts

import { NextRequest, NextResponse } from "next/server";
import { MAX_ARTWORKS } from "@/lib/constants";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const discordUsername = request.nextUrl.searchParams.get("discord_username");
    if (!discordUsername) {
      return NextResponse.json({ error: "Discord username is required" }, { status: 400 });
    }

    const result = await query(
      "SELECT COUNT(*) FROM artworks WHERE username = $1",
      [discordUsername]
    );

    const artworkCount = parseInt(result.rows[0].count, 10) || 0;
    return NextResponse.json({ count: artworkCount, limitReached: artworkCount >= MAX_ARTWORKS });
  } catch (error) {
    console.error("Error checking artwork limit:", error);
    return NextResponse.json({ error: "Failed to check artwork limit" }, { status: 500 });
  }
}