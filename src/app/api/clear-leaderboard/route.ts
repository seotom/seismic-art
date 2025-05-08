// src/app/api/clear-leaderboard/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Проверяем, является ли пользователь админом
    const discordId = request.cookies.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    // Удаляем все записи из таблицы votes
    await query("DELETE FROM votes", []);

    return NextResponse.json({ message: "Leaderboard cleared successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error in clear-leaderboard route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}