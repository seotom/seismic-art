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
import { ADMIN_DISCORD_IDS } from "@/lib/constants"; // Импорт списка админов

export const revalidate = 0;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; filter?: string }>;
}) {
  // Проверяем наличие Discord ID в cookies
  const cookieStore = await cookies();
  const discordId = cookieStore.get("discord_id")?.value;

  // Если нет discord_id или он не в списке админов, перенаправляем на логин
  if (!discordId || !ADMIN_DISCORD_IDS.includes(discordId)) {
    redirect("/admin/login");
  }

  // Создаем клиент Supabase (без передачи сессии, так как используем анонимный ключ)
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  // Получаем данные пользователя (опционально, если нужно для отображения)
  const { data: user, error: userError } = await supabase.auth.getUser();
  if (userError) {
    console.error("Error fetching user:", userError);
  }

  const resolvedSearchParams = await searchParams;
  const searchTerm = resolvedSearchParams.search || "";
  const filter = resolvedSearchParams.filter || "all";

  const { count: allCount } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true });

  const { count: approvedCount } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true })
    .eq("is_approved", true)
    .eq("is_hidden", false);

  const { count: hiddenCount } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true })
    .eq("is_hidden", true);

  const { count: pendingCount } = await supabase
    .from("artworks")
    .select("*", { count: "exact", head: true })
    .eq("is_approved", false)
    .eq("is_hidden", false);

  const statusCounts = {
    all: allCount || 0,
    approved: approvedCount || 0,
    hidden: hiddenCount || 0,
    pending: pendingCount || 0,
  };

  let query = supabase
    .from("artworks")
    .select("*")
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

  const { data: artworks, error } = await query;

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

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900 relative">
      <LoadingOverlay isLoading={false} />
      <header className="py-6 mb-8">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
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
          <div className="flex items-center gap-4">
            <ClientLogoutForm />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Admin Review Panel ({filter.charAt(0).toUpperCase() + filter.slice(1)})
        </h1>
        <AdminSearch initialSearchTerm={searchTerm} statusCounts={statusCounts} />
        <AdminArtworksGrid initialArtworks={mappedArtworks} filter={filter} />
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