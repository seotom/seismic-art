// scr/app/api/vote-up/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    // Получаем artwork_id из query-параметров
    const { searchParams } = new URL(request.url);
    const artworkId = searchParams.get("artworkId");
    if (!artworkId) {
      return NextResponse.json({ error: "Missing artworkId" }, { status: 400 });
    }

    // Получаем общее количество голосов для арта из таблицы votes
    const { count, error: countError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("artwork_id", parseInt(artworkId));

    if (countError) {
      console.error("Error counting votes:", countError);
      return NextResponse.json({ error: "Failed to count votes" }, { status: 500 });
    }

    return NextResponse.json({ votes: count || 0 }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art GET route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { artworkId } = await request.json();
    if (!artworkId) {
      return NextResponse.json({ error: "Missing artworkId" }, { status: 400 });
    }

    // Вставляем запись в таблицу votes
    const { error: insertError } = await supabase
      .from("votes")
      .insert({ discord_id: discordId, artwork_id: artworkId });

    if (insertError) {
      console.error("Error inserting vote:", insertError);
      return NextResponse.json({ error: "Failed to vote" }, { status: 500 });
    }

    // Получаем общее количество голосов для арта
    const { count, error: countError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("artwork_id", artworkId);

    if (countError) {
      console.error("Error counting votes:", countError);
      return NextResponse.json({ error: "Failed to count votes" }, { status: 500 });
    }

    return NextResponse.json({ votes: count }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}