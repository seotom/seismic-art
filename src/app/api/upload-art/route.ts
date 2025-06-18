// src/app/api/upload-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Artwork } from "@/lib/data";
import sharp from "sharp";
import { transliterate } from "transliteration";
import { promises as fs } from "fs";
import path from "path";

// Функция для санирования имени файла
const sanitizeFileName = (fileName: string): string => {
  const nameWithoutExtension = fileName.split(".").slice(0, -1).join(".");
  const transliteratedName = transliterate(nameWithoutExtension)
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${transliteratedName}.webp`;
};

import { query } from "@/lib/db";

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
    const userRoleResult = await query(
      "SELECT upload_limit FROM user_roles WHERE discord_id = $1",
      [discordId]
    );
    const userRoleData = userRoleResult.rows[0];

    if (!userRoleData) {
      console.error("User role not found for discord_id:", discordId);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const uploadLimit = userRoleData.upload_limit ?? 0;

    // Проверяем количество загруженных артов
    const artworkCountResult = await query(
      "SELECT COUNT(*) FROM artworks WHERE discord_id = $1",
      [discordId]
    );
    const submittedCount = parseInt(artworkCountResult.rows[0].count, 10) || 0;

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
    if (fileSizeMB > 10) {
      return NextResponse.json({ error: "File size exceeds 10 MB limit. Try to compress it." }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const compressedImage = await sharp(fileBuffer)
      .webp({ quality: 80 })
      .toBuffer();

    // Санируем имя файла
    const sanitizedFileName = sanitizeFileName(`${Date.now()}-${file.name}`);

    // Сохраняем файл локально
    const filePath = path.join(process.cwd(), "public/storage", sanitizedFileName);
    await fs.writeFile(filePath, compressedImage);

    // Формируем публичный URL
    const baseUrl = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";
    const publicUrl = `${baseUrl}/storage/${sanitizedFileName}`;

    // Вставляем запись в базу
    const insertResult = await query(
      `INSERT INTO artworks (title, description, image_url, username, discord_id, is_approved, is_hidden)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, description, publicUrl, discordUsername, discordId, false, false]
    );

    const newArtwork: Artwork = {
      id: insertResult.rows[0].id,
      title: insertResult.rows[0].title,
      description: insertResult.rows[0].description,
      image: insertResult.rows[0].image_url,
      username: insertResult.rows[0].username,
      isApproved: insertResult.rows[0].is_approved,
      isHidden: insertResult.rows[0].is_hidden,
      isLegend: insertResult.rows[0].is_legend,
      createdAt: insertResult.rows[0].created_at,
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