// src/app/api/auth/discord/callback/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state"); // Получаем state
  const baseUrl = process.env.NEXT_PUBLIC_URL;

  if (!baseUrl) {
    console.error("NEXT_PUBLIC_URL is not defined in .env");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  if (!code) {
    return NextResponse.redirect(`${baseUrl}${state === "admin" ? "/admin/login" : "/"}?error=no_code`);
  }

  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID!,
      client_secret: process.env.DISCORD_CLIENT_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: `${baseUrl}/api/auth/discord/callback`,
      code,
      scope: "identify",
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("Discord token error:", data);
    return NextResponse.redirect(`${baseUrl}${state === "admin" ? "/admin/login" : "/"}?error=auth_failed`);
  }

  const accessToken = data.access_token;
  const userResponse = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const userData = await userResponse.json();
  const discordId = userData.id;

  const cookieStore = await cookies();
  cookieStore.set("discord_access_token", accessToken, { path: "/", maxAge: data.expires_in });
  cookieStore.set("discord_username", userData.username, { path: "/", maxAge: data.expires_in });
  cookieStore.set("discord_id", discordId, { path: "/", maxAge: data.expires_in });

  // Редирект в зависимости от state
  if (state === "admin") {
    if (!ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.redirect(`${baseUrl}/admin/login?error=not_admin`);
    }
    return NextResponse.redirect(`${baseUrl}/admin`);
  } else {
    return NextResponse.redirect(`${baseUrl}/`); // Редирект на главную для публичной части
  }
}