// src/app/page.tsx

import { Layout } from "@/components/Layout";
import { getArtworks } from "@/lib/data";
import ClientHome from "@/components/ClientHome";

export const revalidate = 0; // Отключаем ISR, всегда свежие данные

export default async function Home() {
  const artworks = await getArtworks();
  console.log("Artworks fetched for home page:", artworks);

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
        <ClientHome initialArtworks={artworks} />
      </div>
    </Layout>
  );
}