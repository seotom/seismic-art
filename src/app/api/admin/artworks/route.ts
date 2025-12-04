// src/app/api/admin/artworks/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";
import { ADMIN_INFINITE_SCROLL_PER_PAGE } from "@/lib/constants";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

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
    // Проверка доступа администратора
    const cookieStore = await cookies();
    const discordId = cookieStore.get("discord_id")?.value;

    if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const offset = parseInt(searchParams.get("offset") || "0", 10);
    const limit = parseInt(searchParams.get("limit") || String(ADMIN_INFINITE_SCROLL_PER_PAGE), 10);
    const searchTerm = searchParams.get("search") || "";
    const filter = searchParams.get("filter") || "all";

    // Строим запрос для артов
    let query = supabaseAdmin
      .from("artworks")
      .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);

    // Применяем фильтры
    switch (filter.toLowerCase()) {
      case "approved":
        query = query.eq("is_approved", true).eq("is_hidden", false);
        break;
      case "hidden":
        query = query.eq("is_hidden", true);
        break;
      case "pending":
        query = query.eq("is_approved", false).eq("is_hidden", false);
        break;
      case "legends":
        query = query.eq("is_legend", true);
        break;
      case "all":
      default:
        break;
    }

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
    console.error("Error in admin artworks API route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

