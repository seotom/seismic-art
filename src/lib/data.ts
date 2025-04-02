// src/lib/data.ts

import { createClient } from "@supabase/supabase-js";

export interface Artwork {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  isApproved: boolean;
  isHidden: boolean;
}

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY are required.");
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function getArtworks(): Promise<Artwork[]> {
  try {
    const { data: artworks, error } = await supabase
      .from("artworks")
      .select("*")
      .eq("is_approved", true)
      .eq("is_hidden", false) // Исключаем скрытые арты
      .order("id", { ascending: false });

    console.log("Raw artworks from Supabase:", artworks);
    if (error) throw error;

    const mappedArtworks = (artworks || []).map((artwork) => ({
      ...artwork,
      image: artwork.image_url,
    })) as Artwork[];
    console.log("Mapped artworks for home page:", mappedArtworks);

    return mappedArtworks;
  } catch (error) {
    console.error("Error reading artworks:", error);
    return [];
  }
}