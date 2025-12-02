// src/app/api/user-votes/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const discordId = searchParams.get("discordId");

  if (!discordId) {
    return NextResponse.json({ error: "Discord ID is required" }, { status: 400 });
  }

  const { count, error } = await supabaseAdmin
    .from("votes")
    .select("*", { count: "exact", head: true })
    .eq("discord_id", discordId);

  if (error) {
    console.error("Error counting user votes:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }

  const votesCount = count || 0;
  return NextResponse.json({ votesCount });
}
