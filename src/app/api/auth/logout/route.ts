// scr/app/api/auth/logout/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  
  cookieStore.delete("discord_access_token");
  cookieStore.delete("discord_username");
  cookieStore.delete("discord_id");

  return NextResponse.json({ message: "Logged out" });
}