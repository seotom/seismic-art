// src/app/page.tsx

import { Layout } from "@/components/Layout";
import { createClient } from "@supabase/supabase-js";
import { Artwork } from "@/lib/data";
import ClientHome from "@/components/ClientHome";
import { HOME_PER_PAGE } from "@/lib/constants";

export const revalidate = 0; // Отключаем ISR, всегда свежие данные

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

  const resolvedSearchParams = await searchParams;
  const searchTerm = resolvedSearchParams.search || "";
  const page = parseInt(resolvedSearchParams.page || "1", 10) || 1;
  const perPage = HOME_PER_PAGE;

  // Запрос одобренных и не скрытых артов с поиском и пагинацией
  let query = supabase
    .from("artworks")
    .select("id, title, description, image_url, username, is_approved, is_hidden", { count: "exact" })
    .eq("is_approved", true) // Только одобренные
    .eq("is_hidden", false)  // Не скрытые
    .order("id", { ascending: false });

  if (searchTerm) {
    query = query.or(
      `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`
    );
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