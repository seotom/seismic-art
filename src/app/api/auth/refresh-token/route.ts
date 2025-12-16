// src/app/api/auth/refresh-token/route.ts

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    // Читаем refresh_token из httpOnly cookie (безопасно)
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("discord_refresh_token")?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: "Refresh token is required" }, { status: 400 });
    }

    const response = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Failed to refresh token:", data);
      return NextResponse.json({ error: "Failed to refresh token" }, { status: 400 });
    }

    // Обновляем токены в httpOnly cookies
    const expiresIn = data.expires_in;
    cookieStore.set("discord_access_token", data.access_token, {
      path: "/",
      maxAge: expiresIn,
      secure: true,
      httpOnly: true,  // ✅ Безопасно
      sameSite: "strict"
    });
    cookieStore.set("discord_refresh_token", data.refresh_token, {
      path: "/",
      maxAge: expiresIn,
      secure: true,
      httpOnly: true,  // ✅ Безопасно
      sameSite: "strict"
    });

    return NextResponse.json({
      message: "Token refreshed successfully",
      expiresIn: expiresIn,
    });
  } catch (error) {
    console.error("Error in refresh-token route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}