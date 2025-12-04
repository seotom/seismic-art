// src/components/ClientHome.tsx

"use client";

import { Suspense } from "react";
import { ArtworksGrid } from "@/components/ArtworksGrid";
import { Artwork } from "@/lib/data";

interface ClientHomeProps {
  initialArtworks: Artwork[];
  initialSearchTerm: string;
  infiniteScrollPerPage: number;
}

export default function ClientHome({
  initialArtworks,
  initialSearchTerm,
  infiniteScrollPerPage,
}: ClientHomeProps) {
  return (
    <Suspense fallback={<div className="text-center py-8">Loading artworks...</div>}>
      <ArtworksGrid
        initialArtworks={initialArtworks}
        initialSearchTerm={initialSearchTerm}
        infiniteScrollPerPage={infiniteScrollPerPage}
      />
    </Suspense>
  );
}