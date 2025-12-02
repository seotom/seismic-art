// src/app/leaderboard/page.tsx
// ЗАКОММЕНТИРОВАНО - Страница Leaderboard скрыта, но код сохранен для возможного восстановления в будущем

/*
import LeaderboardCard from "@/components/LeaderboardCard";
import { Layout } from "@/components/Layout";
import { supabaseAdmin } from "@/lib/db";

interface ArtworkRow {
  id: number;
  title: string;
  username: string;
  image_url: string;
}

interface Artwork {
  id: number;
  title: string;
  username: string;
  votes: number;
  image_url: string;
  rank?: number;
}

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const { data: artworks, error: artworksError } = await supabaseAdmin
    .from("artworks")
    .select("id, title, username, image_url")
    .eq("is_hidden", false);

  if (artworksError || !artworks) {
    return (
      <Layout>
        <div className="container mx-auto px-4">
          <div className="text-center text-red-600">Error loading leaderboard</div>
        </div>
      </Layout>
    );
  }

  const artworksWithVotes: Artwork[] = await Promise.all(
    artworks.map(async (artwork: ArtworkRow) => {
      const { count, error: votesError } = await supabaseAdmin
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("artwork_id", artwork.id);

      const votes = count || 0;
      return { ...artwork, votes };
    })
  );

  // Filter the artefacts, excluding those with 0 votes
  const filteredArtworks = artworksWithVotes.filter((artwork) => artwork.votes > 0);

  // Sort the artefacts: first by descending votes, in case of equal votes - by id
  const sortedArtworks = filteredArtworks.sort((a, b) => {
    if (b.votes !== a.votes) {
      return b.votes - a.votes;
    }
    return a.id - b.id;
  });

  // Assigning ranks: same number of votes → same rank, tight ranking
  let currentRank = 1;
  let previousVotes = sortedArtworks[0]?.votes;
  const artworksWithRanks = sortedArtworks.map((artwork, index) => {
    if (index > 0 && artwork.votes !== previousVotes) {
      currentRank++;
      previousVotes = artwork.votes;
    }
    return { ...artwork, rank: currentRank };
  });

  // Limit the number of displayed works to 30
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
*/

// Временная заглушка - страница недоступна
import { Layout } from "@/components/Layout";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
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
