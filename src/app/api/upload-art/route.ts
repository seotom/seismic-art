// src/app/api/upload-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Artwork } from "@/lib/data";
import sharp from "sharp";
import { transliterate } from "transliteration";
import { supabaseAdmin } from "@/lib/db";
import { uploadFile } from "@/lib/storage";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

// Функция для санирования имени файла
const sanitizeFileName = (fileName: string): string => {
  const nameWithoutExtension = fileName.split(".").slice(0, -1).join(".");
  const transliteratedName = transliterate(nameWithoutExtension)
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${transliteratedName}.webp`;
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const discordUsername = formData.get("discord_username") as string;
    const xPostUrl = formData.get("x_post_url") as string | null;

    if (!file || !title || !discordUsername) {
      return NextResponse.json({ error: "All required fields are required" }, { status: 400 });
    }

    // Получаем discord_id из кук
    const cookies = request.headers.get("cookie") || "";
    const discordId = cookies
      .split("; ")
      .find((row) => row.startsWith("discord_id="))
      ?.split("=")[1];

    if (!discordId) {
      return NextResponse.json({ error: "Discord ID not found in cookies" }, { status: 401 });
    }

    // Проверяем, является ли пользователь админом
    const isAdmin = ADMIN_DISCORD_IDS.includes(discordId);

    // Для админа лимиты не применяются
    if (!isAdmin) {
      // Закомментировано - проверка лимитов для обычных пользователей (теперь загрузка только через админку)
      // Запрашиваем upload_limit из таблицы user_roles
      // const { data: userRoleData, error: userRoleError } = await supabaseAdmin
      //   .from("user_roles")
      //   .select("upload_limit")
      //   .eq("discord_id", discordId)
      //   .single();

      // if (userRoleError || !userRoleData) {
      //   console.error("User role not found for discord_id:", discordId, userRoleError);
      //   return NextResponse.json({ error: "User role not found" }, { status: 403 });
      // }

      // const uploadLimit = userRoleData.upload_limit ?? 0;

      // Проверяем количество загруженных артов
      // const { count: submittedCount, error: countError } = await supabaseAdmin
      //   .from("artworks")
      //   .select("*", { count: "exact", head: true })
      //   .eq("discord_id", discordId);

      // if (countError) {
      //   console.error("Error counting artworks:", countError);
      //   return NextResponse.json({ error: "Failed to check artwork limit" }, { status: 500 });
      // }

      // Проверяем, не превышен ли лимит
      // if ((submittedCount || 0) >= uploadLimit) {
      //   console.warn(`User ${discordId} attempted to upload beyond limit: ${submittedCount}/${uploadLimit}`);
      //   return NextResponse.json(
      //     { error: `You have reached the maximum limit of ${uploadLimit} artworks for your role` },
      //     { status: 403 }
      //   );
      // }

      // Обычные пользователи больше не могут загружать арты
      return NextResponse.json(
        { error: "Only administrators can upload artworks. Please use the admin panel." },
        { status: 403 }
      );
    }

    // Проверка размера файла
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 10) {
      return NextResponse.json({ error: "File size exceeds 10 MB limit. Try to compress it." }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const compressedImage = await sharp(fileBuffer)
      .webp({ quality: 80 })
      .toBuffer();

    // Санируем имя файла
    const sanitizedFileName = sanitizeFileName(`${Date.now()}-${file.name}`);

    // Загружаем файл в Supabase Storage
    const publicUrl = await uploadFile(compressedImage, sanitizedFileName);

    // Вставляем запись в базу
    const { data: newArtworkData, error: insertError } = await supabaseAdmin
      .from("artworks")
      .insert({
        title,
        description,
        image_url: publicUrl,
        username: discordUsername,
        discord_id: discordId,
        x_post_url: xPostUrl || null,
        is_approved: false,
        is_hidden: false,
      })
      .select()
      .single();

    if (insertError || !newArtworkData) {
      console.error("Error inserting artwork:", insertError);
      // Пытаемся удалить загруженный файл при ошибке
      try {
        await supabaseAdmin.storage.from("artworks").remove([sanitizedFileName]);
      } catch (deleteError) {
        console.error("Failed to delete uploaded file after error:", deleteError);
      }
      return NextResponse.json({ error: "Failed to save artwork" }, { status: 500 });
    }

    const newArtwork: Artwork = {
      id: newArtworkData.id,
      title: newArtworkData.title,
      description: newArtworkData.description,
      image: newArtworkData.image_url,
      username: newArtworkData.username,
      xPostUrl: newArtworkData.x_post_url || null,
      isApproved: newArtworkData.is_approved,
      isHidden: newArtworkData.is_hidden,
      isLegend: newArtworkData.is_legend || false,
      createdAt: newArtworkData.created_at || "",
    };

    return NextResponse.json({
      message: "Artwork uploaded successfully!",
      artwork: newArtwork,
    });
  } catch (error) {
    console.error("Error uploading artwork:", error);
    return NextResponse.json({ error: "Failed to upload artwork" }, { status: 500 });
  }
}
