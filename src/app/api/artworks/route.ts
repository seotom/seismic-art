// src/app/api/artworks/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";
import { INFINITE_SCROLL_PER_PAGE } from "@/lib/constants";

// Интерфейс для данных из базы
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
  created_at: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const offset = parseInt(searchParams.get("offset") || "0", 10);
    const limit = parseInt(searchParams.get("limit") || String(INFINITE_SCROLL_PER_PAGE), 10);
    const searchTerm = searchParams.get("search") || "";

    // Строим запрос для одобренных и не скрытых артов, исключая легенды
    let query = supabaseAdmin
      .from("artworks")
      .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
      .eq("is_approved", true)
      .eq("is_hidden", false)
      .eq("is_legend", false)
      .order("id", { ascending: false }) // Новые арты первыми
      .range(offset, offset + limit - 1);

    // Добавляем поиск, если есть
    if (searchTerm) {
      query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`);
    }

    const { data: artworks, error: artworksError } = await query;

    if (artworksError) {
      console.error("Error fetching artworks:", artworksError);
      return NextResponse.json(
        { error: "Failed to fetch artworks" },
        { status: 500 }
      );
    }

    // Преобразуем данные в нужный формат
    const mappedArtworks = (artworks || []).map((artwork: ArtworkRow) => ({
      id: artwork.id,
      title: artwork.title,
      description: artwork.description,
      image: artwork.image_url,
      username: artwork.username,
      xPostUrl: artwork.x_post_url,
      isApproved: artwork.is_approved,
      isHidden: artwork.is_hidden,
      isLegend: artwork.is_legend,
      createdAt: artwork.created_at || "",
    }));

    return NextResponse.json({
      artworks: mappedArtworks,
      hasMore: mappedArtworks.length === limit, // Если получили полную порцию, значит есть еще
    });
  } catch (error) {
    console.error("Error in artworks API route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

