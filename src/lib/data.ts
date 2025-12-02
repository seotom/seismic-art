// src/lib/data.ts

import { supabaseAdmin } from "@/lib/db";

// Интерфейс для строки из базы данных
export interface ArtworkRow {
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

export interface Artwork {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  xPostUrl: string | null;
  isApproved: boolean;
  isHidden: boolean;
  isLegend: boolean;
  createdAt: string;
}

export async function getArtworks(): Promise<Artwork[]> {
  try {
    const { data: artworks, error } = await supabaseAdmin
      .from("artworks")
      .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
      .eq("is_approved", true)
      .eq("is_hidden", false)
      .order("id", { ascending: false });

    if (error) {
      console.error("Error reading artworks:", error);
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
  } catch (error) {
    console.error("Error reading artworks:", error);
    return [];
  }
}
