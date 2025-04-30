// src/app/api/user-votes/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const discordId = searchParams.get("discordId");

  if (!discordId) {
    return NextResponse.json({ error: "Discord ID is required" }, { status: 400 });
  }

  const { count, error } = await supabase
    .from("votes")
    .select("*", { count: "exact" })
    .eq("discord_id", discordId);

  if (error) {
    console.error("Error fetching user votes:", error);
    return NextResponse.json({ error: "Failed to fetch user votes" }, { status: 500 });
  }

  return NextResponse.json({ votesCount: count || 0 });
}