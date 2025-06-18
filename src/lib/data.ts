// src/lib/data.ts

import { query } from "@/lib/db";

// Интерфейс для строки из базы данных
export interface ArtworkRow {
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

export interface Artwork {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  isApproved: boolean;
  isHidden: boolean;
  isLegend: boolean;
  createdAt: string;
}

export async function getArtworks(): Promise<Artwork[]> {
  try {
    const result = await query(
      `SELECT id, title, description, image_url, username, is_approved, is_hidden, is_legend, created_at
       FROM artworks
       WHERE is_approved = true AND is_hidden = false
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
      createdAt: artwork.created_at,
    }));
  } catch (error) {
    console.error("Error reading artworks:", error);
    return [];
  }
}