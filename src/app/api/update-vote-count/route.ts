// src/app/api/update-vote-count/route.ts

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

    // Запрашиваем vote_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabase
      .from("user_roles")
      .select("vote_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("Error fetching user role from Supabase:", userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Подсчитываем количество голосов пользователя из таблицы votes
    const { count, error: countError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error fetching user votes count:", countError);
      return NextResponse.json({ error: "Failed to fetch vote count" }, { status: 500 });
    }

    const voteCount = count ?? 0;

    // Обновляем cookies vote_count и vote_limit
    const response = NextResponse.json({ voteCount, vote_limit: voteLimit }, { status: 200 });
    response.cookies.set("vote_count", String(voteCount ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя
      secure: true,
      httpOnly: false,
      sameSite: "strict",
    });
    response.cookies.set("vote_limit", String(voteLimit ?? 0), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 неделя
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