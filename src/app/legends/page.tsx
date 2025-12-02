// src/app/legends/page.tsx
// ЗАКОММЕНТИРОВАНО - Страница Legends скрыта, но код сохранен для возможного восстановления в будущем

/*
import { supabaseAdmin } from "@/lib/db";
import { ArtworkCard } from "@/components/ArtworkCard";
import { Layout } from "@/components/Layout";
import { Artwork, ArtworkRow } from "@/lib/data";

export const revalidate = 0;

async function getLegendaryArtworks(): Promise<Artwork[]> {
  const { data: artworks, error } = await supabaseAdmin
    .from("artworks")
    .select("id, title, description, image_url, username, is_approved, is_hidden, is_legend, created_at")
    .eq("is_legend", true)
    .eq("is_hidden", false)
    .order("id", { ascending: false });

  if (error) {
    console.error("Error fetching legendary artworks:", error);
    return [];
  }

  const mappedArtworks = (artworks || []).map((artwork: ArtworkRow) => {
    return {
      id: artwork.id,
      title: artwork.title,
      description: artwork.description,
      image: artwork.image_url,
      username: artwork.username,
      isApproved: artwork.is_approved,
      isHidden: artwork.is_hidden,
      isLegend: artwork.is_legend,
      createdAt: artwork.created_at || "N/A", // Заменяем null на "N/A" для соответствия типу string
    };
  });

  return mappedArtworks;
}

export default async function LegendsCornerPage() {
  const artworks = await getLegendaryArtworks();

  return (
    <Layout>
      <div className="container mx-auto px-4 mb-12">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-bold text-center mb-4">Seismic Legends Corner</h1>
          <p className="text-xl text-zinc-700 dark:text-zinc-300 mb-2">
            Community-recognized arts that will be in our heart forever ❤️
          </p>
        </div>
        {artworks.length === 0 ? (
          <div className="text-center py-12 border-t border-zinc-300 dark:border-zinc-800">
            <h2 className="text-2xl font-semibold mb-2">There is no arts yet here</h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              But they'll be here very soon. Stay tuned 😏
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                id={artwork.id}
                title={artwork.title}
                description={artwork.description}
                image={artwork.image}
                username={artwork.username}
                created_at={artwork.createdAt}
                hideVoting={true}
              />
            ))}
          </section>
        )}
      </div>
    </Layout>
  );
}
*/

// Временная заглушка - страница недоступна
import { Layout } from "@/components/Layout";

export default async function LegendsCornerPage() {
  return (
    <Layout>
      <div className="container mx-auto px-4 mb-12">
        <div className="text-center py-12">
          <h1 className="text-3xl font-bold mb-4">Page Not Available</h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            This page has been temporarily disabled.
          </p>
        </div>
      </div>
    </Layout>
  );
}
