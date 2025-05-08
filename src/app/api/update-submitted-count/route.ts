// src/app/api/update-submitted-count/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Получаем discord_id из cookies
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем upload_limit из таблицы user_roles
    const userRoleResult = await query(
      "SELECT upload_limit FROM user_roles WHERE discord_id = $1",
      [discordId]
    );

    const userRoleData = userRoleResult.rows[0];
    if (!userRoleData) {
      console.error("User role not found for discord_id:", discordId);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const uploadLimit = userRoleData.upload_limit ?? 0;

    // Запрашиваем количество загруженных артов
    const countResult = await query(
      "SELECT COUNT(*) FROM artworks WHERE discord_id = $1",
      [discordId]
    );
    const submittedCount = parseInt(countResult.rows[0].count, 10) || 0;

    // Обновляем cookies submitted_count и upload_limit
    const response = NextResponse.json({ submittedCount, upload_limit: uploadLimit }, { status: 200 });
    response.cookies.set("submitted_count", String(submittedCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя
      secure: true,
      httpOnly: false,
      sameSite: "strict",
    });
    response.cookies.set("upload_limit", String(uploadLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,
      sameSite: "strict",
    });

    return response;
  } catch (error) {
    console.error("Error in update-submitted-count route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}