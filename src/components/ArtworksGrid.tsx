// src/components/ArtworksGrid.tsx

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArtworkCard } from "@/components/ArtworkCard";
import { SearchBar } from "@/components/SearchBar";
import { Artwork } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";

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
      router.push(`/?${url.toString()}`, { scroll: false });
    });
  };

  // Фильтрация для исключения легенд
  const filteredArtworks = initialArtworks.filter((artwork) => !artwork.isLegend);

  // Логика для отображения страниц
  const siblingCount = 3; // 3 страницы слева и справа от текущей для 7 видимых страниц
  let startPage = 1;
  let endPage = Math.min(5, totalPages); // Для первой страницы — первые 5

  if (currentPage > 1) {
    startPage = Math.max(1, currentPage - 3);
    endPage = Math.min(totalPages, currentPage + 3);
    if (endPage - startPage < 6) {
      if (currentPage < totalPages - 3) {
        endPage = Math.min(totalPages, startPage + 6);
      } else {
        startPage = Math.max(1, endPage - 6);
      }
    }
  }

  if (currentPage === totalPages && totalPages > 5) {
    startPage = Math.max(1, totalPages - 8); // Последние 9 страниц
    endPage = totalPages;
  }

  const hasLeftEllipsis = startPage > 1;
  const hasRightEllipsis = endPage < totalPages;

  return (
    <>
      <div className="max-w-md mx-auto mb-12">
        <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
      </div>

      {filteredArtworks.length === 0 ? (
        <div className="text-center py-12 border-t border-zinc-300 dark:border-zinc-800">
          <h2 className="text-2xl font-semibold mb-2">There is no approved arts for now</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            But they'll be here soon. Stay tuned for new contest 😏
          </p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtworks.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                id={artwork.id}
                title={artwork.title}
                description={artwork.description}
                image={artwork.image}
                username={artwork.username}
                xPostUrl={artwork.xPostUrl}
                created_at={artwork.createdAt}
              />
            ))}
          </section>

          <div className="mt-12 py-12 border-t border-zinc-300 dark:border-zinc-800 flex justify-center items-center gap-3">
            {startPage > 1 && (
              <Link href={`/?page=1${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`} className="text-stone-600 hover:underline">
                1
              </Link>
            )}
            {hasLeftEllipsis && <span className="px-3">...</span>}
            {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) => (
              <span
                key={page}
                className={page === currentPage ? "font-bold text-black dark:text-white" : "text-stone-600 hover:underline"}
              >
                {page === currentPage ? page : <Link href={`/?page=${page}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`}>{page}</Link>}
              </span>
            ))}
            {hasRightEllipsis && <span className="px-3">...</span>}
            {endPage < totalPages && (
              <Link href={`/?page=${totalPages}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`} className="text-stone-600 hover:underline">
                {totalPages}
              </Link>
            )}
          </div>
        </>
      )}
    </>
  );
}