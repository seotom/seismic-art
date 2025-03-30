// src/components/ClientHome.tsx

"use client";

import { ArtworksGrid } from "@/components/ArtworksGrid";
import { Artwork } from "@/lib/data";

function ClientHome({ initialArtworks }: { initialArtworks: Artwork[] }) {
  return (
    <>
      <ArtworksGrid initialArtworks={initialArtworks} />
    </>
  );
}

export default ClientHome;