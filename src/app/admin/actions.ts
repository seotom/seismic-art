// src/app/admin/actions.ts

"use server";

import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { query } from "@/lib/db";
import { promises as fs } from "fs";
import path from "path";

// Интерфейс для данных, возвращаемых из базы
interface ArtworkRow {
  id: number;
  title: string;
  description: string;
  image_url: string;
  username: string;
  is_approved: boolean;
  is_hidden: boolean;
  is_legend: boolean;
  created_at: string;
}

async function fetchAllArtworks() {
  const result = await query(
    `SELECT id, title, description, image_url, username, is_approved, is_hidden, is_legend, created_at
     FROM artworks
     ORDER BY id DESC`,
    []
  );

  return (result.rows || []).map((artwork: ArtworkRow) => ({
    id: artwork.id,
    title: artwork.title,
    description: artwork.description,
    image: artwork.image_url,
    username: artwork.username,
    isApproved: artwork.is_approved,
    isHidden: artwork.is_hidden,
    isLegend: artwork.is_legend,
    createdAt: artwork.created_at, // Добавляем created_at
  }));
}

async function checkAdminAccess() {
  const cookieStore = await cookies();
  const discordId = cookieStore.get("discord_id")?.value;

  console.log("Checking admin access. Discord ID:", discordId);

  if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
    console.error("Unauthorized: Discord ID not found or not an admin");
    throw new Error("Unauthorized: Only admins can perform this action");
  }
}

export async function approveArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Approving artwork(s) with ID(s):", ids);

  await query(
    "UPDATE artworks SET is_approved = true WHERE id = ANY($1)",
    [ids]
  );

  return fetchAllArtworks();
}

export async function deleteArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Deleting artwork(s) with ID(s):", ids);

  // Получаем image_url для всех артов, которые собираемся удалить
  const artworkResult = await query(
    "SELECT image_url FROM artworks WHERE id = ANY($1)",
    [ids]
  );

  // Удаляем файлы с диска
  for (const artwork of artworkResult.rows) {
    if (artwork.image_url) {
      const fileName = artwork.image_url.split("/").pop();
      const filePath = path.join(process.cwd(), "public/storage", fileName);
      try {
        await fs.unlink(filePath);
        console.log(`Successfully deleted file: ${filePath}`);
      } catch (err) {
        console.warn(`Failed to delete file ${filePath}:`, err);
      }
    }
  }

  // Удаляем связанные голоса
  await query(
    "DELETE FROM votes WHERE artwork_id = ANY($1)",
    [ids]
  );

  // Удаляем сам арт
  await query(
    "DELETE FROM artworks WHERE id = ANY($1)",
    [ids]
  );

  console.log("Artwork(s) deleted successfully");

  return fetchAllArtworks();
}

export async function hideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Hiding artwork(s) with ID(s):", ids);

  await query(
    "UPDATE artworks SET is_hidden = true WHERE id = ANY($1)",
    [ids]
  );

  return fetchAllArtworks();
}

export async function unhideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Unhiding artwork(s) with ID(s):", ids);

  await query(
    "UPDATE artworks SET is_hidden = false WHERE id = ANY($1)",
    [ids]
  );

  return fetchAllArtworks();
}