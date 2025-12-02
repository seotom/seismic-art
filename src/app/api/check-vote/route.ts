// src/app/api/check-vote/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    // Получаем discord_id из куки
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Получаем artwork_id из query-параметров
    const { searchParams } = new URL(request.url);
    const artworkId = searchParams.get("artworkId");
    if (!artworkId) {
      return NextResponse.json({ error: "Missing artworkId" }, { status: 400 });
    }

    // Проверяем, голосовал ли пользователь
    const { data, error } = await supabaseAdmin
      .from("votes")
      .select("*")
      .eq("discord_id", discordId)
      .eq("artwork_id", parseInt(artworkId))
      .limit(1)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error("Error checking vote:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    // Если запись найдена, пользователь голосовал
    const hasVoted = !!data;

    return NextResponse.json({ hasVoted }, { status: 200 });
  } catch (error) {
    console.error("Error in check-vote route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
