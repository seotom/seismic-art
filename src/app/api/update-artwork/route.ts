// src/app/api/update-artwork/route.ts

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";
import { updateArtworkSchema, validateRequest } from "@/lib/validation";

export async function PUT(request: NextRequest) {
  try {
    // Проверка прав администратора
    const cookieStore = await cookies();
    const discordId = cookieStore.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    
    // Валидация входных данных
    const validation = validateRequest(updateArtworkSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, title, description, username, xPostUrl } = validation.data;

    // Обновляем арт в базе данных (данные уже валидированы и обработаны)
    const { error: updateError } = await supabaseAdmin
      .from("artworks")
      .update({
        title,
        description: description || "",
        username,
        x_post_url: xPostUrl || null,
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

