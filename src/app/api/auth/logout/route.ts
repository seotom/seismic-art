// scr/app/api/auth/logout/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  
  // Удаляем все cookies связанные с авторизацией
  cookieStore.delete("discord_access_token");
  cookieStore.delete("discord_refresh_token");  // ✅ Добавлено
  cookieStore.delete("discord_username");
  cookieStore.delete("discord_id");
  cookieStore.delete("discord_role");
  cookieStore.delete("discord_roles");
  cookieStore.delete("has_art_submission_role");
  cookieStore.delete("has_voting_role");
  cookieStore.delete("upload_limit");
  cookieStore.delete("vote_limit");
  cookieStore.delete("submitted_count");
  cookieStore.delete("vote_count");

  return NextResponse.json({ message: "Logged out" });
}