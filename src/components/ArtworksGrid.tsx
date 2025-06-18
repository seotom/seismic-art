// src/components/ArtworksGrid.tsx

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArtworkCard } from "@/components/ArtworkCard";
import { SearchBar } from "@/components/SearchBar";
import { Artwork } from "@/lib/data";
import { Button } from "@/components/ui/button";

interface ArtworksGridProps {
  initialArtworks: Artwork[];
  initialSearchTerm: string;
  currentPage: number;
  totalPages: number;
  perPage: number;
}

export function ArtworksGrid({
  initialArtworks,
  initialSearchTerm,
  currentPage,
  totalPages,
  perPage,
}: ArtworksGridProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    startTransition(() => {
      const url = new URLSearchParams(window.location.search);
      if (value) url.set("search", encodeURIComponent(value));
      else url.delete("search");
      url.set("page", "1"); // Сбрасываем на первую страницу при новом поиске
      router.push(`/?${url.toString()}`);
    });
  };

  const handlePageChange = (newPage: number) => {
    startTransition(() => {
      const url = new URLSearchParams(window.location.search);
      url.set("page", newPage.toString());
      router.push(`/?${url.toString()}`);
    });
  };

  return (
    <>
      <div className="max-w-md mx-auto mb-12">
        <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
      </div>

      {initialArtworks.length === 0 ? (
        <div className="text-center py-12 border-t border-zinc-300 dark:border-zinc-800">
          <h2 className="text-2xl font-semibold mb-2">There is no approved arts yet</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            But they'll be here very soon. Stay tuned 😏
          </p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {initialArtworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                id={artwork.id}
                title={artwork.title}
                description={artwork.description}
                image={artwork.image}
                username={artwork.username}
                created_at={artwork.createdAt} // Добавляем created_at
              />
            ))}
          </section>

          {/* Пагинация */}
          <div className="mt-12 py-12 border-t border-zinc-300 dark:border-zinc-800 flex justify-center items-center gap-4">
            <Button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={isPending || currentPage === 1}
              variant="outline"
            >
              Previous
            </Button>
            <span>
              Page {currentPage} of {totalPages} {isPending && "(Loading...)"}
            </span>
            <Button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={isPending || currentPage === totalPages}
              variant="outline"
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );
}