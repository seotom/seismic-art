// src/middleware.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") {
    return NextResponse.next();
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const cookiesList = request.cookies.getAll();
  console.log("Middleware cookies:", cookiesList);

  const accessToken = request.cookies.get("sb-access-token")?.value;
  const refreshToken = request.cookies.get("sb-refresh-token")?.value;
  console.log("Access token from cookie:", accessToken);
  console.log("Refresh token from cookie:", refreshToken);

  if (!accessToken || !refreshToken) {
    console.log("No tokens found, redirecting to /admin/login");
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Проверяем токен через getUser
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);

  console.log("Middleware getUser result:", { user, error });

  // Если ошибка или нет пользователя, пытаемся обновить токен
  if (error || !user) {
    if (refreshToken && error?.message.includes("Invalid")) {
      console.log("Access token invalid, attempting to refresh...");
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });

      console.log("Middleware refreshSession result:", { refreshData, refreshError });

      if (refreshError || !refreshData.session) {
        console.log("Refresh failed, redirecting to /admin/login");
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }

      // Обновляем токены
      const newAccessToken = refreshData.session.access_token;
      const newRefreshToken = refreshData.session.refresh_token;
      const refreshedUser = refreshData.session.user;

      const response = NextResponse.next();
      response.cookies.set("sb-access-token", newAccessToken, {
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 1 неделя
        sameSite: "lax",
      });
      response.cookies.set("sb-refresh-token", newRefreshToken, {
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
        sameSite: "lax",
      });
      response.headers.set("x-supabase-session", JSON.stringify(refreshData.session));

      // Проверяем админа с новым пользователем
      const { data: admin, error: adminError } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", refreshedUser.id)
        .single();

      console.log("Middleware admin check (refreshed):", { admin, adminError });

      if (adminError || !admin) {
        console.log("Not an admin after refresh, redirecting to /admin/login");
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }

      return response;
    } else {
      console.log("No valid user and no refresh possible, redirecting to /admin/login");
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // Если пользователь валиден, проверяем админа
  if (request.nextUrl.pathname.startsWith("/admin")) {
    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .single();

    console.log("Middleware admin check:", { admin, adminError });

    if (adminError || !admin) {
      console.log("Not an admin, redirecting to /admin/login");
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    const response = NextResponse.next();
    response.headers.set("x-supabase-session", JSON.stringify({
      access_token: accessToken,
      refresh_token: refreshToken,
      user,
    }));
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};