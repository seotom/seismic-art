// src/app/admin/actions.ts

"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

async function fetchAllArtworks() {
  const { data, error } = await supabase
    .from("artworks")
    .select("id, title, description, image_url, username, is_approved, is_hidden")
    .order("id", { ascending: false });

  if (error) {
    console.error("Error fetching artworks:", error);
    throw new Error(`Failed to fetch artworks: ${error.message}`);
  }

  return (data || []).map((artwork) => ({
    id: artwork.id,
    title: artwork.title,
    description: artwork.description,
    image: artwork.image_url,
    username: artwork.username,
    isApproved: artwork.is_approved,
    isHidden: artwork.is_hidden,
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

  const { error } = await supabase
    .from("artworks")
    .update({ is_approved: true })
    .in("id", ids);

  if (error) {
    console.error("Error approving artwork:", error);
    throw new Error(`Failed to approve artwork: ${error.message}`);
  }

  return fetchAllArtworks();
}

export async function deleteArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Deleting artwork(s) with ID(s):", ids);

  // Удаляем связанные голоса
  const { error: votesError } = await supabase
    .from("votes")
    .delete()
    .in("artwork_id", ids);

  if (votesError) {
    console.error("Error deleting votes:", votesError);
    throw new Error(`Failed to delete votes: ${votesError.message}`);
  }

  // Удаляем сам арт
  const { error: artworkError } = await supabase
    .from("artworks")
    .delete()
    .in("id", ids);

  if (artworkError) {
    console.error("Error deleting artwork:", artworkError);
    throw new Error(`Failed to delete artwork: ${artworkError.message}`);
  }

  console.log("Artwork(s) deleted successfully");

  return fetchAllArtworks();
}

export async function hideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Hiding artwork(s) with ID(s):", ids);

  const { error } = await supabase
    .from("artworks")
    .update({ is_hidden: true })
    .in("id", ids);

  if (error) {
    console.error("Error hiding artwork:", error);
    throw new Error(`Failed to hide artwork: ${error.message}`);
  }

  return fetchAllArtworks();
}

export async function unhideArtwork(id: number | number[]) {
  await checkAdminAccess();

  const ids = Array.isArray(id) ? id : [id];
  console.log("Unhiding artwork(s) with ID(s):", ids);

  const { error } = await supabase
    .from("artworks")
    .update({ is_hidden: false })
    .in("id", ids);

  if (error) {
    console.error("Error unhiding artwork:", error);
    throw new Error(`Failed to unhide artwork: ${error.message}`);
  }

  return fetchAllArtworks();
}