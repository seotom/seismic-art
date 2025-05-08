// src/app/api/user-votes/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const discordId = searchParams.get("discordId");

  if (!discordId) {
    return NextResponse.json({ error: "Discord ID is required" }, { status: 400 });
  }

  const result = await query(
    "SELECT COUNT(*) FROM votes WHERE discord_id = $1",
    [discordId]
  );

  const votesCount = parseInt(result.rows[0].count, 10) || 0;
  return NextResponse.json({ votesCount });
}