// src/app/api/toggle-voting/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const discordId = request.cookies.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    // Получаем текущее значение настройки
    const { data: setting, error: fetchError } = await supabaseAdmin
      .from("site_settings")
      .select("setting_value")
      .eq("setting_name", "voting_enabled")
      .single();

    if (fetchError || !setting) {
      return NextResponse.json({ error: "Voting setting not found" }, { status: 500 });
    }

    const currentValue = setting.setting_value;
    const newValue = !currentValue;

    // Обновляем настройку
    const { error: updateError } = await supabaseAdmin
      .from("site_settings")
      .update({ setting_value: newValue, updated_at: new Date().toISOString() })
      .eq("setting_name", "voting_enabled");

    if (updateError) {
      console.error("Error updating voting setting:", updateError);
      return NextResponse.json({ error: "Failed to update voting setting" }, { status: 500 });
    }

    return NextResponse.json(
      { message: `Voting ${newValue ? "enabled" : "disabled"} successfully`, votingEnabled: newValue },
      { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  } catch (error) {
    console.error("Error toggling voting:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
