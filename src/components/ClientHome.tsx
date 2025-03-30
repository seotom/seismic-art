"use client";

import { ArtworksGrid } from "@/components/ArtworksGrid";

function ClientHome({ initialArtworks }: { initialArtworks: any[] }) {
  return (
    <>
      <ArtworksGrid initialArtworks={initialArtworks} />
    </>
  );
}

export default ClientHome;