// src/app/api/manage-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Artwork } from "@/lib/data";
import { promises as fs } from "fs";
import path from "path";
import { query } from "@/lib/db";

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

export async function GET() {
  try {
    const result = await query(
      "SELECT * FROM artworks ORDER BY id DESC",
      []
    );
    const artworks: Artwork[] = (result.rows || []).map((artwork: ArtworkRow) => ({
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
    return NextResponse.json(artworks);
  } catch (error) {
    console.error("Error fetching artworks:", error);
    return NextResponse.json({ error: "Failed to fetch artworks" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id } = await request.json();
    await query(
      "UPDATE artworks SET is_approved = true WHERE id = $1",
      [id]
    );

    const updatedResult = await query(
      "SELECT * FROM artworks ORDER BY id DESC",
      []
    );
    const updatedArtworks: Artwork[] = (updatedResult.rows || []).map((artwork: ArtworkRow) => ({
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

    return NextResponse.json({ message: "Artwork approved", updatedArtworks });
  } catch (error) {
    console.error("Error approving artwork:", error);
    return NextResponse.json({ error: "Failed to approve artwork" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    const ids = Array.isArray(id) ? id : [id]; // Поддерживаем как одиночный ID, так и массив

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

    // Удаляем сам арт
    await query(
      "DELETE FROM artworks WHERE id = ANY($1)",
      [ids]
    );

    const updatedResult = await query(
      "SELECT * FROM artworks ORDER BY id DESC",
      []
    );
    const updatedArtworks: Artwork[] = (updatedResult.rows || []).map((artwork: ArtworkRow) => ({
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

    return NextResponse.json({ message: "Artwork deleted", updatedArtworks });
  } catch (error) {
    console.error("Error deleting artwork:", error);
    return NextResponse.json({ error: "Failed to delete artwork" }, { status: 500 });
  }
}