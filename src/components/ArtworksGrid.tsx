// src/components/ArtworksGrid.tsx

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArtworkCard } from "@/components/ArtworkCard";
import { Artwork } from "@/lib/data";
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
  const searchTerm = initialSearchTerm;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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
      {filteredArtworks.length === 0 ? (
        <div className="text-center py-16 border-t border-[#825A6D]/30">
          <h2 className="text-2xl font-semibold mb-3 text-foreground">
            {searchTerm ? "No artworks found" : "There is no approved arts for now"}
          </h2>
          <p className="text-muted-foreground">
            {searchTerm 
              ? "Try adjusting your search query or browse all artworks" 
              : "But they'll be here soon. Stay tuned for new contest 😏"}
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

          {totalPages > 1 && (
          <div className="mt-12 py-12 border-t border-[#825A6D]/30 flex justify-center items-center gap-3">
            {startPage > 1 && (
              <Link 
                href={`/?page=1${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`} 
                className="px-4 py-2 border border-[#825A6D]/40 rounded-md text-muted-foreground hover:text-[#825A6D] hover:border-[#825A6D] transition-colors"
              >
                1
              </Link>
            )}
            {hasLeftEllipsis && <span className="px-3 text-muted-foreground">...</span>}
            {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) => (
              page === currentPage ? (
                <span
                  key={page}
                  className="px-4 py-2 border border-[#825A6D] rounded-md font-bold text-foreground"
                >
                  {page}
                </span>
              ) : (
                <Link 
                  key={page}
                  href={`/?page=${page}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`}
                  className="px-4 py-2 border border-[#825A6D]/40 rounded-md text-muted-foreground hover:text-[#825A6D] hover:border-[#825A6D] transition-colors"
                >
                  {page}
                </Link>
              )
            ))}
            {hasRightEllipsis && <span className="px-3 text-muted-foreground">...</span>}
            {endPage < totalPages && (
              <Link 
                href={`/?page=${totalPages}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`} 
                className="px-4 py-2 border border-[#825A6D]/40 rounded-md text-muted-foreground hover:text-[#825A6D] hover:border-[#825A6D] transition-colors"
              >
                {totalPages}
              </Link>
            )}
          </div>
          )}
        </>
      )}
    </>
  );
}