// src/middleware.ts

import { NextRequest, NextResponse } from "next/server";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

export async function middleware(request: NextRequest) {
  // Пропускаем страницу логина без проверки
  if (request.nextUrl.pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Получаем cookies из запроса
  const cookieStore = request.cookies;
  const discordId = cookieStore.get("discord_id")?.value;

  // Если нет discord_id или он не в списке админов, перенаправляем на логин
  if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Если всё ок, пропускаем запрос дальше
  const response = NextResponse.next();
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};