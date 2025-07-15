// src/app/page.tsx

import { Layout } from "@/components/Layout";
import { Artwork } from "@/lib/data";
import ClientHome from "@/components/ClientHome";
import { HOME_PER_PAGE } from "@/lib/constants";
import { query } from "@/lib/db";

// Интерфейс для данных из базы
interface ArtworkRow {
  id: number;
  title: string;
  description: string;
  image_url: string;
  username: string;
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

  // Запрос одобренных и не скрытых артов с поиском и пагинацией, исключая легенды
  let baseQuery = `
    SELECT id, title, description, image_url, username, is_approved, is_hidden, is_legend, created_at
    FROM artworks
    WHERE is_approved = true AND is_hidden = false AND is_legend = false
  `;
  const queryParams: (string | number)[] = [];

  if (searchTerm) {
    baseQuery += ` AND (title ILIKE $1 OR description ILIKE $2 OR username ILIKE $3)`;
    queryParams.push(`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`);
  }

  // Подсчёт общего количества записей
  const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) AS subquery`;
  const countResult = await query(countQuery, queryParams);
  const count = parseInt(countResult.rows[0].count, 10) || 0;

  // Пагинация
  baseQuery += ` ORDER BY id ASC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
  queryParams.push(perPage, (page - 1) * perPage);

  const artworksResult = await query(baseQuery, queryParams);
  const artworks = artworksResult.rows;

  const mappedArtworks: Artwork[] = (artworks || []).map((artwork: ArtworkRow) => ({
    id: artwork.id,
    title: artwork.title,
    description: artwork.description,
    image: artwork.image_url,
    username: artwork.username,
    isApproved: artwork.is_approved,
    isHidden: artwork.is_hidden,
    isLegend: artwork.is_legend,
    createdAt: artwork.created_at || "", // По умолчанию пустая строка, если null
  }));

  const totalPages = Math.ceil(count / perPage);

  return (
    <Layout>
      <div className="container mx-auto px-4">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Seismic Art Area</h1>
          <p className="text-xl text-zinc-700 dark:text-zinc-300 mb-2">
            Hall of Fame for selected arts by Seismic community.
          </p>
          <p className="text-xl text-zinc-700 dark:text-zinc-300">
            From community. For community ❤️
          </p>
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