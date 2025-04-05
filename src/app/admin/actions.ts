// src/app/admin/actions.ts

"use server";

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

async function fetchAllArtworks() {
  const { data, error } = await supabase.from("artworks").select("*");
  if (error) throw error;
  return data;
}

export async function approveArtwork(id: number | number[]) {
  const ids = Array.isArray(id) ? id : [id];
  await supabase.from("artworks").update({ is_approved: true }).in("id", ids);
  return fetchAllArtworks();
}

export async function deleteArtwork(id: number | number[]) {
  const ids = Array.isArray(id) ? id : [id];
  await supabase.from("artworks").delete().in("id", ids);
  return fetchAllArtworks();
}

export async function hideArtwork(id: number | number[]) {
  const ids = Array.isArray(id) ? id : [id];
  await supabase.from("artworks").update({ is_hidden: true }).in("id", ids);
  return fetchAllArtworks();
}

export async function unhideArtwork(id: number | number[]) {
  const ids = Array.isArray(id) ? id : [id];
  await supabase.from("artworks").update({ is_hidden: false }).in("id", ids);
  return fetchAllArtworks();
}