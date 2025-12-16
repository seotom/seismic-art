// src/app/api/update-vote-count/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    // Получаем discord_id из cookies
    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем vote_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabaseAdmin
      .from("user_roles")
      .select("vote_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("User role not found for discord_id:", discordId, userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Подсчитываем количество голосов пользователя
    const { count: voteCount, error: countError } = await supabaseAdmin
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error counting votes:", countError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    // Обновляем cookies vote_count и vote_limit
    const response = NextResponse.json({ voteCount: voteCount || 0, vote_limit: voteLimit }, { status: 200 });
    // Эти cookies используются на клиенте для UI, поэтому httpOnly: false
    // Но защищены через sameSite: strict для защиты от CSRF
    response.cookies.set("vote_count", String(voteCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,  // Используется на клиенте
      sameSite: "strict",  // ✅ Защита от CSRF
    });
    response.cookies.set("vote_limit", String(voteLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: true,
      httpOnly: false,  // Используется на клиенте
      sameSite: "strict",  // ✅ Защита от CSRF
    });

    return response;
  } catch (error) {
    console.error("Error in update-vote-count route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
