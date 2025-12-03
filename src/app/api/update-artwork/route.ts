// src/app/api/update-artwork/route.ts

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";

export async function PUT(request: NextRequest) {
  try {
    // Проверка прав администратора
    const cookieStore = await cookies();
    const discordId = cookieStore.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, title, description, username, xPostUrl } = await request.json();

    if (!id || !title || !username) {
      return NextResponse.json(
        { error: "ID, title, and username are required" },
        { status: 400 }
      );
    }

    // Обновляем арт в базе данных
    const { error: updateError } = await supabaseAdmin
      .from("artworks")
      .update({
        title: title.trim(),
        description: description?.trim() || "",
        username: username.trim(),
        x_post_url: xPostUrl?.trim() || null,
      })
      .eq("id", id);

    if (updateError) {
      console.error("Error updating artwork:", updateError);
      return NextResponse.json(
        { error: "Failed to update artwork" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Artwork updated successfully" });
  } catch (error) {
    console.error("Error updating artwork:", error);
    return NextResponse.json(
      { error: "Failed to update artwork" },
      { status: 500 }
    );
  }
}

