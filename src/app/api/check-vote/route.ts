// src/app/api/check-vote/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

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
    const result = await query(
      "SELECT * FROM votes WHERE discord_id = $1 AND artwork_id = $2 LIMIT 1",
      [discordId, parseInt(artworkId)]
    );

    // Если запись найдена, пользователь голосовал
    const hasVoted = result.rows.length > 0;

    return NextResponse.json({ hasVoted }, { status: 200 });
  } catch (error) {
    console.error("Error in check-vote route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}