// src/app/leaderboard/page.tsx

import { createClient } from "@supabase/supabase-js";
import LeaderboardCard from "@/components/LeaderboardCard";
import { Layout } from "@/components/Layout";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

interface Artwork {
  id: number;
  title: string;
  username: string;
  votes: number;
  image_url: string;
  rank?: number;
}

// Отключаем кэширование для этой страницы
export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const { data: artworks, error } = await supabase
    .from("artworks")
    .select("id, title, username, image_url")
    .eq("is_hidden", false);

  if (error || !artworks) {
    console.error("Error fetching artworks:", error);
    return (
      <Layout>
        <div className="container mx-auto px-4">
          <div className="text-center text-red-600">Error loading leaderboard</div>
        </div>
      </Layout>
    );
  }

  const artworksWithVotes: Artwork[] = await Promise.all(
    artworks.map(async (artwork) => {
      const { count, error: countError } = await supabase
        .from("votes")
        .select("*", { count: "exact" })
        .eq("artwork_id", artwork.id);

      if (countError) {
        console.error(`Error counting votes for artwork ${artwork.id}:`, countError);
        return { ...artwork, votes: 0 };
      }

      // console.log(`Artwork ID: ${artwork.id}, Votes: ${count || 0}`); // Отладка
      return { ...artwork, votes: count || 0 };
    })
  );

  // Фильтруем арты, исключая те, у которых 0 голосов
  const filteredArtworks = artworksWithVotes.filter((artwork) => artwork.votes > 0);

  // Сортируем арты: сначала по убыванию голосов, при равных голосах — по id
  const sortedArtworks = filteredArtworks.sort((a, b) => {
    if (b.votes !== a.votes) {
      return b.votes - a.votes;
    }
    return a.id - b.id;
  });

  // Присваиваем ранги: одинаковое число голосов → одинаковый ранг, плотное ранжирование
  let currentRank = 1;
  let previousVotes = sortedArtworks[0]?.votes;
  const artworksWithRanks = sortedArtworks.map((artwork, index) => {
    if (index > 0 && artwork.votes !== previousVotes) {
      currentRank++;
      previousVotes = artwork.votes;
    }
    return { ...artwork, rank: currentRank };
  });

  // Ограничиваем количество отображаемых работ до 30
  const limitedArtworks = artworksWithRanks.slice(0, 30);

  return (
    <Layout>
      <div className="container mx-auto px-4 mb-12">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-bold text-center mb-4">Leaderboard: Top-30 Community Arts</h1>
          <p className="text-xl text-zinc-700 dark:text-zinc-300 mb-2">
            The best community arts. Chosen by vote community members.
          </p>
        </div>
        {limitedArtworks.length === 0 ? (
          <p className="text-center text-zinc-500">There are currently no arts found with votes available.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {limitedArtworks.map((artwork) => (
              <LeaderboardCard
                key={artwork.id}
                rank={artwork.rank!}
                id={artwork.id}
                title={artwork.title}
                username={artwork.username}
                votes={artwork.votes}
                imageUrl={artwork.image_url}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}