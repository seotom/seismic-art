// src/app/admin/actions.ts

"use server";

import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";
import { deleteFileByUrl } from "@/lib/storage";

// Интерфейс для данных, возвращаемых из базы
interface ArtworkRow {
  id: number;
  title: string;
  description: string;
  image_url: string;
  username: string;
  x_post_url: string | null;
  is_approved: boolean;
  is_hidden: boolean;
  is_legend: boolean;
  created_at: string;
}

async function fetchAllArtworks() {
  const { data: artworks, error } = await supabaseAdmin
    .from("artworks")
    .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
    .order("id", { ascending: false });

  if (error) {
    console.error("Error fetching artworks:", error);
    return [];
  }

  return (artworks || []).map((artwork: ArtworkRow) => ({
    id: artwork.id,
    title: artwork.title,
    description: artwork.description,
    image: artwork.image_url,
    username: artwork.username,
    xPostUrl: artwork.x_post_url,
    isApproved: artwork.is_approved,
    isHidden: artwork.is_hidden,
    isLegend: artwork.is_legend,
    createdAt: artwork.created_at,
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

  const { error } = await supabaseAdmin
    .from("artworks")
    .update({ is_approved: true })
    .in("id", ids);

  if (error) {
    console.error("Error approving artwork:", error);
    throw error;
  }

  return fetchAllArtworks();
}

export async function deleteArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Deleting artwork(s) with ID(s):", ids);

  // Получаем image_url для всех артов, которые собираемся удалить
  const { data: artworksToDelete, error: fetchError } = await supabaseAdmin
    .from("artworks")
    .select("image_url")
    .in("id", ids);

  if (fetchError) {
    console.error("Error fetching artworks to delete:", fetchError);
    throw fetchError;
  }

  // Удаляем файлы из Supabase Storage
  if (artworksToDelete) {
    for (const artwork of artworksToDelete) {
      if (artwork.image_url) {
        await deleteFileByUrl(artwork.image_url);
      }
    }
  }

  // Удаляем связанные голоса
  await supabaseAdmin.from("votes").delete().in("artwork_id", ids);

  // Удаляем сам арт
  const { error: deleteError } = await supabaseAdmin
    .from("artworks")
    .delete()
    .in("id", ids);

  if (deleteError) {
    console.error("Error deleting artwork:", deleteError);
    throw deleteError;
  }

  console.log("Artwork(s) deleted successfully");

  return fetchAllArtworks();
}

export async function hideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Hiding artwork(s) with ID(s):", ids);

  const { error } = await supabaseAdmin
    .from("artworks")
    .update({ is_hidden: true })
    .in("id", ids);

  if (error) {
    console.error("Error hiding artwork:", error);
    throw error;
  }

  return fetchAllArtworks();
}

export async function unhideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Unhiding artwork(s) with ID(s):", ids);

  const { error } = await supabaseAdmin
    .from("artworks")
    .update({ is_hidden: false })
    .in("id", ids);

  if (error) {
    console.error("Error unhiding artwork:", error);
    throw error;
  }

  return fetchAllArtworks();
}
