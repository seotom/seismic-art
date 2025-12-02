// src/app/admin/page.tsx

import Image from "next/image";
import Link from "next/link";
// import { ThemeToggle } from "@/components/ThemeToggle"; // Убрано - темная тема по умолчанию
import { AdminArtworksGrid } from "@/components/AdminArtworksGrid";
import { AdminSearch } from "@/components/AdminSearch";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { Artwork, ArtworkRow } from "@/lib/data";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import ClientLogoutForm from "./ClientLogoutForm";
import { ADMIN_DISCORD_IDS, ADMIN_PER_PAGE } from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";
import AdminPageClient from "./AdminPageClient";
import { BackgroundPattern } from "@/components/BackgroundPattern";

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

  // Получаем счетчики для разных статусов
  const [allCount, approvedCount, hiddenCount, pendingCount, legendsCount] = await Promise.all([
    supabaseAdmin.from("artworks").select("*", { count: "exact", head: true }),
    supabaseAdmin
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("is_approved", true)
      .eq("is_hidden", false),
    supabaseAdmin.from("artworks").select("*", { count: "exact", head: true }).eq("is_hidden", true),
    supabaseAdmin
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("is_approved", false)
      .eq("is_hidden", false),
    supabaseAdmin.from("artworks").select("*", { count: "exact", head: true }).eq("is_legend", true),
  ]);

  const statusCounts = {
    all: allCount.count || 0,
    approved: approvedCount.count || 0,
    hidden: hiddenCount.count || 0,
    pending: pendingCount.count || 0,
    legends: legendsCount.count || 0,
  };

  // Строим запрос для артов
  let query = supabaseAdmin.from("artworks").select("*", { count: "exact" });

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

  // Добавляем поиск
  if (searchTerm) {
    query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`);
  }

  // Получаем общее количество
  const { count, error: countError } = await query;

  if (countError) {
    console.error("Error counting artworks:", countError);
  }

  const totalCount = count || 0;

  // Получаем данные с пагинацией
  let dataQuery = supabaseAdmin
    .from("artworks")
    .select("id, title, description, image_url, username, x_post_url, is_approved, is_hidden, is_legend, created_at")
    .order("id", { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  // Применяем те же фильтры
  switch (filter.toLowerCase()) {
    case "approved":
      dataQuery = dataQuery.eq("is_approved", true).eq("is_hidden", false);
      break;
    case "hidden":
      dataQuery = dataQuery.eq("is_hidden", true);
      break;
    case "pending":
      dataQuery = dataQuery.eq("is_approved", false).eq("is_hidden", false);
      break;
    case "legends":
      dataQuery = dataQuery.eq("is_legend", true);
      break;
    case "all":
    default:
      break;
  }

  // Добавляем поиск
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
    createdAt: artwork.created_at,
  }));

  const totalPages = Math.ceil(totalCount / perPage);

  return (
    <div className="min-h-screen relative">
      <BackgroundPattern />
      <div className="relative z-10">
        <LoadingOverlay isLoading={false} />
        <header className="py-6 mb-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="relative h-8 w-8 flex-shrink-0">
              <Image
                src="/seismic-only-logo.svg"
                alt="Seismic"
                width={32}
                height={32}
                className="object-contain h-8 w-8"
                priority
              />
            </div>
            <span className="text-xl font-semibold text-muted-foreground/70">
              Seismic Art Area
            </span>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <ClientLogoutForm />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-4 text-center bg-gradient-to-r from-[#825A6D] to-[#523542] bg-clip-text text-transparent">
          Admin Review Dashboard ({filter.charAt(0).toUpperCase() + filter.slice(1)})
        </h1>
        <p className="text-base text-center text-muted-foreground mb-8">
          Be very careful when moderating arts from members!
        </p>
        <AdminPageClient />
        <AdminSearch initialSearchTerm={searchTerm} statusCounts={statusCounts} />
        <AdminArtworksGrid
          initialArtworks={mappedArtworks}
          filter={filter}
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
        />
      </div>

      <footer className="py-8 mt-12 border-t border-[#825A6D]/30 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Seismic Art Area. Crafted with love
            </div>
            <div className="flex items-center space-x-6">
              <Link
                href="https://seismic.systems/"
                target="_blank"
                className="text-sm text-muted-foreground hover:text-[#825A6D] transition-colors"
              >
                Seismic.systems
              </Link>
            </div>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
