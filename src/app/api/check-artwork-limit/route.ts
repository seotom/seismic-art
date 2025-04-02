// src/app/api/check-artwork-limit/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { MAX_ARTWORKS } from "@/lib/constants";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const discordUsername = request.nextUrl.searchParams.get("discord_username");
    if (!discordUsername) {
      return NextResponse.json({ error: "Discord username is required" }, { status: 400 });
    }

    const { count, error: countError } = await supabase
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("username", discordUsername);

    if (countError) {
      console.error("Error counting artworks:", countError);
      throw countError;
    }

    if (count === null) {
      console.error("Count is null, assuming zero artworks for safety");
    }

    const artworkCount = count ?? 0;
    return NextResponse.json({ count: artworkCount, limitReached: artworkCount >= MAX_ARTWORKS });
  } catch (error) {
    console.error("Error checking artwork limit:", error);
    return NextResponse.json({ error: "Failed to check artwork limit" }, { status: 500 });
  }
}