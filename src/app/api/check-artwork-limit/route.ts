// src/app/api/check-artwork-limit/route.ts

import { NextRequest, NextResponse } from "next/server";
import { MAX_ARTWORKS } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const discordUsername = request.nextUrl.searchParams.get("discord_username");
    if (!discordUsername) {
      return NextResponse.json({ error: "Discord username is required" }, { status: 400 });
    }

    const { count, error } = await supabaseAdmin
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("username", discordUsername);

    if (error) {
      console.error("Error checking artwork limit:", error);
      return NextResponse.json({ error: "Failed to check artwork limit" }, { status: 500 });
    }

    const artworkCount = count || 0;
    return NextResponse.json({ count: artworkCount, limitReached: artworkCount >= MAX_ARTWORKS });
  } catch (error) {
    console.error("Error checking artwork limit:", error);
    return NextResponse.json({ error: "Failed to check artwork limit" }, { status: 500 });
  }
}
