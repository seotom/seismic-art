// src/app/api/upload-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Artwork } from "@/lib/data";
import sharp from "sharp";
import { transliterate } from "transliteration";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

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

    if (!file || !title || !description || !discordUsername) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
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

    // Запрашиваем upload_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabase
      .from("user_roles")
      .select("upload_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("Error fetching user role from Supabase:", userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const uploadLimit = userRoleData.upload_limit ?? 0;

    // Проверяем количество загруженных артов в Supabase
    const { count, error: countError } = await supabase
      .from("artworks")
      .select("*", { count: "exact" })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error fetching submitted artworks count:", countError);
      return NextResponse.json({ error: "Failed to verify upload limit" }, { status: 500 });
    }

    const submittedCount = count ?? 0;

    // Проверяем, не превышен ли лимит
    if (submittedCount >= uploadLimit) {
      console.warn(`User ${discordId} attempted to upload beyond limit: ${submittedCount}/${uploadLimit}`);
      return NextResponse.json(
        { error: `You have reached the maximum limit of ${uploadLimit} artworks for your role` },
        { status: 403 }
      );
    }

    // Проверка размера файла
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 3) {
      return NextResponse.json({ error: "File size exceeds 3 MB limit. Try to compress it." }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const compressedImage = await sharp(fileBuffer)
      .webp({ quality: 80 })
      .toBuffer();

    // Санируем имя файла
    const sanitizedFileName = sanitizeFileName(`${Date.now()}-${file.name}`);

    const { error: uploadError } = await supabase.storage
      .from("artworks")
      .upload(sanitizedFileName, compressedImage, {
        contentType: "image/webp",
      });

    if (uploadError) {
      console.error("Upload error details:", uploadError);
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage
      .from("artworks")
      .getPublicUrl(sanitizedFileName);

    const { data: artworkData, error: insertError } = await supabase
      .from("artworks")
      .insert({
        image_url: publicUrlData.publicUrl,
        title,
        description,
        username: discordUsername,
        discord_id: discordId,
        is_approved: false,
        is_hidden: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error details:", insertError);
      throw insertError;
    }

    const newArtwork: Artwork = artworkData;

    return NextResponse.json({
      message: "Artwork uploaded successfully!",
      artwork: newArtwork,
    });
  } catch (error) {
    console.error("Error uploading artwork:", error);
    return NextResponse.json({ error: "Failed to upload artwork" }, { status: 500 });
  }
}