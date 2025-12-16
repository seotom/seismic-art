// src/app/api/manage-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Artwork } from "@/lib/data";
import { supabaseAdmin } from "@/lib/db";
import { deleteFileByUrl } from "@/lib/storage";
import { manageArtworkSchema, validateRequest } from "@/lib/validation";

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

export async function GET() {
  try {
    const { data: artworks, error } = await supabaseAdmin
      .from("artworks")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Error fetching artworks:", error);
      return NextResponse.json({ error: "Failed to fetch artworks" }, { status: 500 });
    }

    const mappedArtworks: Artwork[] = (artworks || []).map((artwork: ArtworkRow) => ({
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

    return NextResponse.json(mappedArtworks);
  } catch (error) {
    console.error("Error fetching artworks:", error);
    return NextResponse.json({ error: "Failed to fetch artworks" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Валидация входных данных
    const validation = validateRequest(manageArtworkSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const ids = validation.data.id;

    const { error: updateError } = await supabaseAdmin
      .from("artworks")
      .update({ is_approved: true })
      .in("id", ids);

    if (updateError) {
      console.error("Error approving artwork:", updateError);
      return NextResponse.json({ error: "Failed to approve artwork" }, { status: 500 });
    }

    const { data: updatedArtworks, error: fetchError } = await supabaseAdmin
      .from("artworks")
      .select("*")
      .order("id", { ascending: false });

    if (fetchError) {
      console.error("Error fetching updated artworks:", fetchError);
      return NextResponse.json({ error: "Failed to fetch updated artworks" }, { status: 500 });
    }

    const mappedArtworks: Artwork[] = (updatedArtworks || []).map((artwork: ArtworkRow) => ({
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

    return NextResponse.json({ message: "Artwork approved", updatedArtworks: mappedArtworks });
  } catch (error) {
    console.error("Error approving artwork:", error);
    return NextResponse.json({ error: "Failed to approve artwork" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Валидация входных данных
    const validation = validateRequest(manageArtworkSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const ids = validation.data.id;

    // Получаем image_url для всех артов, которые собираемся удалить
    const { data: artworksToDelete, error: fetchError } = await supabaseAdmin
      .from("artworks")
      .select("image_url")
      .in("id", ids);

    if (fetchError) {
      console.error("Error fetching artworks to delete:", fetchError);
      return NextResponse.json({ error: "Failed to fetch artworks" }, { status: 500 });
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
    await supabaseAdmin
      .from("votes")
      .delete()
      .in("artwork_id", ids);

    // Удаляем сам арт
    const { error: deleteError } = await supabaseAdmin
      .from("artworks")
      .delete()
      .in("id", ids);

    if (deleteError) {
      console.error("Error deleting artwork:", deleteError);
      return NextResponse.json({ error: "Failed to delete artwork" }, { status: 500 });
    }

    // Получаем обновленный список артов
    const { data: updatedArtworks, error: fetchUpdatedError } = await supabaseAdmin
      .from("artworks")
      .select("*")
      .order("id", { ascending: false });

    if (fetchUpdatedError) {
      console.error("Error fetching updated artworks:", fetchUpdatedError);
      return NextResponse.json({ error: "Failed to fetch updated artworks" }, { status: 500 });
    }

    const mappedArtworks: Artwork[] = (updatedArtworks || []).map((artwork: ArtworkRow) => ({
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

    return NextResponse.json({ message: "Artwork deleted", updatedArtworks: mappedArtworks });
  } catch (error) {
    console.error("Error deleting artwork:", error);
    return NextResponse.json({ error: "Failed to delete artwork" }, { status: 500 });
  }
}
