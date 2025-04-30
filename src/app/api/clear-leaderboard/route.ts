// src/app/api/clear-leaderboard/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function POST(request: NextRequest) {
  try {
    // Проверяем, является ли пользователь админом
    const discordId = request.cookies.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    // Удаляем все записи из таблицы votes
    const { error } = await supabase.from("votes").delete().neq("id", 0); // Удаляем все записи

    if (error) {
      console.error("Error clearing leaderboard:", error);
      return NextResponse.json({ error: "Failed to clear leaderboard" }, { status: 500 });
    }

    return NextResponse.json({ message: "Leaderboard cleared successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error in clear-leaderboard route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}