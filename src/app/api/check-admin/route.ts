// src/app/api/check-admin/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const discordId = request.cookies.get("discord_id")?.value;

    if (!discordId) {
      return NextResponse.json({ isAdmin: false }, { status: 200 });
    }

    const isAdmin = ADMIN_DISCORD_IDS.includes(discordId);

    return NextResponse.json({ isAdmin }, { status: 200 });
  } catch (error) {
    console.error("Error checking admin status:", error);
    return NextResponse.json({ isAdmin: false }, { status: 200 });
  }
}

