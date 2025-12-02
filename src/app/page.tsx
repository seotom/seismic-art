// src/app/page.tsx

import { Layout } from "@/components/Layout";
import { Artwork } from "@/lib/data";
import ClientHome from "@/components/ClientHome";
import { HOME_PER_PAGE } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";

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
  created_at: string | null; // Позволяем null
}

export const revalidate = 0;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const searchTerm = resolvedSearchParams.search || "";
  const page = parseInt(resolvedSearchParams.page || "1", 10) || 1;
  const perPage = HOME_PER_PAGE;

  // Строим запрос для одобренных и не скрытых артов, исключая легенды
  let query = supabaseAdmin
    .from("artworks")
    .select("*", { count: "exact" })
    .eq("is_approved", true)
    .eq("is_hidden", false)
    .eq("is_legend", false);

  // Добавляем поиск, если есть
  if (searchTerm) {
    query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`);
  }

  // Получаем общее количество для пагинации
  const { count, error: countError } = await query;

  if (countError) {
    console.error("Error counting artworks:", countError);
  }

  const totalCount = count || 0;

  // Получаем данные с пагинацией
  let dataQuery = supabaseAdmin
    .from("artworks")
    .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
    .eq("is_approved", true)
    .eq("is_hidden", false)
    .eq("is_legend", false)
    .order("id", { ascending: false }) // Новые арты первыми
    .range((page - 1) * perPage, page * perPage - 1);

  if (searchTerm) {
    dataQuery = dataQuery.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`);
  }

  const { data: artworks, error: artworksError } = await dataQuery;

  if (artworksError) {
    console.error("Error fetching artworks:", artworksError);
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
    createdAt: artwork.created_at || "", // По умолчанию пустая строка, если null
  }));

  const totalPages = Math.ceil(totalCount / perPage);

  return (
    <Layout>
      <div className="container mx-auto px-4">
        <header className="mb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-[#ffffff] to-[#9e677e] bg-clip-text text-transparent">
            Seismic Art Area
          </h1>
          <p className="text-xl md:text-xl font-light mb-12">
            Hall of Fame for dedicated arts by Seismic community members ⭐
          </p>
          <div className="w-32 h-[3px] bg-[#825A6D]/80 mx-auto"></div>
        </header>
        <ClientHome
          initialArtworks={mappedArtworks}
          initialSearchTerm={searchTerm}
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
        />
      </div>
    </Layout>
  );
}
