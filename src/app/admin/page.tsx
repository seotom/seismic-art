// src/app/admin/page.tsx

import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AdminArtworksGrid } from "@/components/AdminArtworksGrid";
import { AdminSearch } from "@/components/AdminSearch";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { Artwork, ArtworkRow } from "@/lib/data";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import ClientLogoutForm from "./ClientLogoutForm";
import { ADMIN_DISCORD_IDS, ADMIN_PER_PAGE } from "@/lib/constants";
import { query } from "@/lib/db";

export const revalidate = 0;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; filter?: string; page?: string }>;
}) {
  const cookieStore = await cookies();
  const discordId = cookieStore.get("discord_id")?.value;

  if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
    redirect("/admin/login");
  }

  const resolvedSearchParams = await searchParams;
  const searchTerm = resolvedSearchParams.search || "";
  const filter = resolvedSearchParams.filter || "all";
  const page = parseInt(resolvedSearchParams.page || "1", 10) || 1;
  const perPage = ADMIN_PER_PAGE;

  // Параллельный подсчет статусов
  const [allResult, approvedResult, hiddenResult, pendingResult, legendsResult] = await Promise.all([
    query("SELECT COUNT(*) FROM artworks", []),
    query("SELECT COUNT(*) FROM artworks WHERE is_approved = true AND is_hidden = false", []),
    query("SELECT COUNT(*) FROM artworks WHERE is_hidden = true", []),
    query("SELECT COUNT(*) FROM artworks WHERE is_approved = false AND is_hidden = false", []),
    query("SELECT COUNT(*) FROM artworks WHERE is_legend = true", []), // Новый запрос для подсчёта легенд
  ]);

  const statusCounts = {
    all: parseInt(allResult.rows[0].count, 10) || 0,
    approved: parseInt(approvedResult.rows[0].count, 10) || 0,
    hidden: parseInt(hiddenResult.rows[0].count, 10) || 0,
    pending: parseInt(pendingResult.rows[0].count, 10) || 0,
    legends: parseInt(legendsResult.rows[0].count, 10) || 0, // Добавляем количество легенд
  };

  let baseQuery = `
    SELECT id, title, description, image_url, username, is_approved, is_hidden, is_legend, created_at
    FROM artworks
  `;
  const queryParams: (string | number)[] = [];

  if (searchTerm) {
    baseQuery += ` WHERE (title ILIKE $1 OR description ILIKE $2 OR username ILIKE $3)`;
    queryParams.push(`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`);
  }

  switch (filter.toLowerCase()) {
    case "approved":
      baseQuery += queryParams.length
        ? ` AND is_approved = true AND is_hidden = false`
        : ` WHERE is_approved = true AND is_hidden = false`;
      break;
    case "hidden":
      baseQuery += queryParams.length
        ? ` AND is_hidden = true`
        : ` WHERE is_hidden = true`;
      break;
    case "pending":
      baseQuery += queryParams.length
        ? ` AND is_approved = false AND is_hidden = false`
        : ` WHERE is_approved = false AND is_hidden = false`;
      break;
    case "legends":
      baseQuery += queryParams.length
        ? ` AND is_legend = true`
        : ` WHERE is_legend = true`;
      break;
    case "all":
    default:
      break;
  }

  // Подсчёт общего количества записей
  const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) AS subquery`;
  const countResult = await query(countQuery, queryParams);
  const count = parseInt(countResult.rows[0].count, 10) || 0;

  // Пагинация
  baseQuery += ` ORDER BY id DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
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
    createdAt: artwork.created_at, // Добавляем маппинг created_at
  }));

  const totalPages = Math.ceil(count / perPage);

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900 relative">
      <LoadingOverlay isLoading={false} />
      <header className="py-6 mb-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <Link href="/" className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="relative w-8 h-8">
              <Image
                src="/favicon.svg"
                alt="Seismic Art Hub"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <span className="text-xl font-semibold">Seismic Art Area</span>
          </Link>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <ClientLogoutForm />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-4 text-center">
          Admin Review Dashboard ({filter.charAt(0).toUpperCase() + filter.slice(1)})
        </h1>
        <p className="text-base text-center text-zinc-700 dark:text-zinc-300 mb-8">
          Be very careful when moderating arts from members!
        </p>
        <AdminSearch initialSearchTerm={searchTerm} statusCounts={statusCounts} />
        <AdminArtworksGrid
          initialArtworks={mappedArtworks}
          filter={filter}
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
        />
      </div>

      <footer className="py-8 mt-12 border-t border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              © {new Date().getFullYear()} Seismic Art Area. Crafted with love ❤️
            </div>
            <div className="flex items-center space-x-6">
              <Link
                href="https://seismic.systems/"
                target="_blank"
                className="text-sm text-zinc-500 dark:text-zinc-400 hover:underline"
              >
                Seismic.systems
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}