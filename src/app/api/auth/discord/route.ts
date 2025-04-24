// src/app/api/auth/discord/route.ts

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_URL;
  if (!baseUrl) {
    console.error("NEXT_PUBLIC_URL is not defined in .env");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  const url = new URL("https://discord.com/api/oauth2/authorize");
  url.searchParams.set("client_id", process.env.DISCORD_CLIENT_ID!);
  url.searchParams.set("redirect_uri", `${baseUrl}/api/auth/discord/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify guilds.members.read"); // Исправляем scope

  // Добавляем state для определения источника авторизации
  const isAdminLogin = request.nextUrl.searchParams.get("admin") === "true";
  url.searchParams.set("state", isAdminLogin ? "admin" : "public");

  return NextResponse.redirect(url.toString());
}