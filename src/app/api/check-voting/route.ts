// src/app/api/check-voting/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";

export async function GET() {
  try {
    const { data: setting, error } = await supabaseAdmin
      .from("site_settings")
      .select("setting_value")
      .eq("setting_name", "voting_enabled")
      .single();

    if (error || !setting) {
      return NextResponse.json({ error: "Voting setting not found" }, { status: 500 });
    }

    const votingEnabled = setting.setting_value;
    return NextResponse.json(
      { votingEnabled },
      { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" } }
    );
  } catch (error) {
    console.error("Error checking voting status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
