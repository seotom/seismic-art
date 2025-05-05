// src/app/admin/page.tsx

import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AdminArtworksGrid } from "@/components/AdminArtworksGrid";
import { AdminSearch } from "@/components/AdminSearch";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { createClient } from "@supabase/supabase-js";
import { Artwork } from "@/lib/data";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import ClientLogoutForm from "./ClientLogoutForm";
import { ADMIN_DISCORD_IDS, ADMIN_PER_PAGE } from "@/lib/constants";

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

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

  const resolvedSearchParams = await searchParams;
  const searchTerm = resolvedSearchParams.search || "";
  const filter = resolvedSearchParams.filter || "all";
  const page = parseInt(resolvedSearchParams.page || "1", 10) || 1;
  const perPage = ADMIN_PER_PAGE;

  // Параллельный подсчет статусов
  const [all, approved, hidden, pending] = await Promise.all([
    supabase.from("artworks").select("*", { count: "exact", head: true }),
    supabase.from("artworks").select("*", { count: "exact", head: true }).eq("is_approved", true).eq("is_hidden", false),
    supabase.from("artworks").select("*", { count: "exact", head: true }).eq("is_hidden", true),
    supabase.from("artworks").select("*", { count: "exact", head: true }).eq("is_approved", false).eq("is_hidden", false),
  ]);

  const statusCounts = {
    all: all.count || 0,
    approved: approved.count || 0,
    hidden: hidden.count || 0,
    pending: pending.count || 0,
  };

  let query = supabase
    .from("artworks")
    .select("id, title, description, image_url, username, is_approved, is_hidden", { count: "exact" })
    .order("id", { ascending: false });

  if (searchTerm) {
    query = query.or(
      `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`
    );
  }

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
    case "all":
    default:
      break;
  }

  const { data: artworks, count, error } = await query.range((page - 1) * perPage, page * perPage - 1);

  if (error) {
    console.error("Error fetching artworks:", error);
  }

  const mappedArtworks: Artwork[] = (artworks || []).map((artwork) => ({
    id: artwork.id,
    title: artwork.title,
    description: artwork.description,
    image: artwork.image_url,
    username: artwork.username,
    isApproved: artwork.is_approved,
    isHidden: artwork.is_hidden,
  }));

  const totalPages = Math.ceil((count || 0) / perPage);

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