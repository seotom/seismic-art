// src/components/ClientHome.tsx

"use client";

import { ArtworksGrid } from "@/components/ArtworksGrid";
import { Artwork } from "@/lib/data";

interface ClientHomeProps {
  initialArtworks: Artwork[];
  initialSearchTerm: string;
  currentPage: number;
  totalPages: number;
  perPage: number;
}

export default function ClientHome({
  initialArtworks,
  initialSearchTerm,
  currentPage,
  totalPages,
  perPage,
}: ClientHomeProps) {
  return (
    <>
      <ArtworksGrid
        initialArtworks={initialArtworks}
        initialSearchTerm={initialSearchTerm}
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
      />
    </>
  );
}