// src/app/api/update-submitted-count/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function POST(request: NextRequest) {
  try {
    // Получаем discord_id из cookies
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем upload_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabase
      .from("user_roles")
      .select("upload_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("Error fetching user role from Supabase:", userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const uploadLimit = userRoleData.upload_limit ?? 0;

    // Запрашиваем количество загруженных артов из Supabase
    const { count, error: countError } = await supabase
      .from("artworks")
      .select("*", { count: "exact" })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error fetching submitted artworks count:", countError);
      return NextResponse.json({ error: "Failed to fetch submitted count" }, { status: 500 });
    }

    const submittedCount = count ?? 0;

    // Обновляем cookies submitted_count и upload_limit
    const response = NextResponse.json({ submittedCount, upload_limit: uploadLimit }, { status: 200 });
    response.cookies.set("submitted_count", String(submittedCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя, синхронизируем с другими cookies
      secure: true,
      httpOnly: false, // Доступно для клиентского JS
      sameSite: "strict",
    });
    response.cookies.set("upload_limit", String(uploadLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя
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