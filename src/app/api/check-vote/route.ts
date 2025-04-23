// src/app/api/check-vote/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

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

    // Запрашиваем таблицу votes, чтобы проверить, голосовал ли пользователь
    const { data, error } = await supabase
      .from("votes")
      .select("*")
      .eq("discord_id", discordId) // Заменили user_id на discord_id
      .eq("artwork_id", parseInt(artworkId))
      .maybeSingle();

    if (error) {
      console.error("Error checking vote:", error);
      return NextResponse.json({ error: "Failed to check vote" }, { status: 500 });
    }

    // Если запись найдена, пользователь голосовал
    const hasVoted = !!data;

    return NextResponse.json({ hasVoted }, { status: 200 });
  } catch (error) {
    console.error("Error in check-vote route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}