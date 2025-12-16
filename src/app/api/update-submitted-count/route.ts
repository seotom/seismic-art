// src/app/api/update-submitted-count/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Получаем discord_id из cookies
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем upload_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabaseAdmin
      .from("user_roles")
      .select("upload_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("User role not found for discord_id:", discordId, userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const uploadLimit = userRoleData.upload_limit ?? 0;

    // Запрашиваем количество загруженных артов
    const { count: submittedCount, error: countError } = await supabaseAdmin
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error counting artworks:", countError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    // Обновляем cookies submitted_count и upload_limit
    const response = NextResponse.json({ submittedCount: submittedCount || 0, upload_limit: uploadLimit }, { status: 200 });
    // Эти cookies используются на клиенте для UI, поэтому httpOnly: false
    // Но защищены через sameSite: strict для защиты от CSRF
    response.cookies.set("submitted_count", String(submittedCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя
      secure: true,
      httpOnly: false,  // Используется на клиенте
      sameSite: "strict",  // ✅ Защита от CSRF
    });
    response.cookies.set("upload_limit", String(uploadLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,  // Используется на клиенте
      sameSite: "strict",  // ✅ Защита от CSRF
    });

    return response;
  } catch (error) {
    console.error("Error in update-submitted-count route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
