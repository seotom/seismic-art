// src/app/api/update-vote-count/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Получаем discord_id из cookies
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем vote_limit из таблицы user_roles
    const userRoleResult = await query(
      "SELECT vote_limit FROM user_roles WHERE discord_id = $1",
      [discordId]
    );

    const userRoleData = userRoleResult.rows[0];
    if (!userRoleData) {
      console.error("User role not found for discord_id:", discordId);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Подсчитываем количество голосов пользователя
    const countResult = await query(
      "SELECT COUNT(*) FROM votes WHERE discord_id = $1",
      [discordId]
    );
    const voteCount = parseInt(countResult.rows[0].count, 10) || 0;

    // Обновляем cookies vote_count и vote_limit
    const response = NextResponse.json({ voteCount, vote_limit: voteLimit }, { status: 200 });
    response.cookies.set("vote_count", String(voteCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,
      sameSite: "strict",
    });
    response.cookies.set("vote_limit", String(voteLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,
      sameSite: "strict",
    });

    return response;
  } catch (error) {
    console.error("Error in update-vote-count route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}