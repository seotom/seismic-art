// src/components/ArtworksGrid.tsx

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ArtworkCard } from "@/components/ArtworkCard";
import { Artwork } from "@/lib/data";

interface ArtworksGridProps {
  initialArtworks: Artwork[];
  initialSearchTerm: string;
  infiniteScrollPerPage: number; // Количество артов для ленивой загрузки
}

export function ArtworksGrid({
  initialArtworks,
  initialSearchTerm,
  infiniteScrollPerPage,
}: ArtworksGridProps) {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("search") || initialSearchTerm;
  
  const [artworks, setArtworks] = useState<Artwork[]>(initialArtworks);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false); // Начинаем с false, чтобы избежать проблем с гидратацией
  const [offset, setOffset] = useState(initialArtworks.length);
  const [isMounted, setIsMounted] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  // Устанавливаем isMounted после монтирования компонента и проверяем, есть ли еще арты
  useEffect(() => {
    setIsMounted(true);
    
    // Проверяем, есть ли еще арты после начальной загрузки
    const checkHasMore = async () => {
      if (initialArtworks.length === 0) {
        setHasMore(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          offset: initialArtworks.length.toString(),
          limit: "1", // Проверяем только один арт
        });
        if (searchTerm) {
          params.append("search", searchTerm);
        }

        const response = await fetch(`/api/artworks?${params.toString()}`);
        if (response.ok) {
          const data = await response.json();
          setHasMore(data.artworks && data.artworks.length > 0);
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error checking for more artworks:", error);
        setHasMore(false);
      }
    };

    checkHasMore();
  }, []);

  // Сброс при изменении поискового запроса
  useEffect(() => {
    setArtworks(initialArtworks);
    setOffset(initialArtworks.length);
    
    // Проверяем, есть ли еще арты после сброса поиска
    const checkHasMoreAfterReset = async () => {
      if (initialArtworks.length === 0) {
        setHasMore(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          offset: initialArtworks.length.toString(),
          limit: "1",
        });
        const currentSearchTerm = searchParams.get("search") || "";
        if (currentSearchTerm) {
          params.append("search", currentSearchTerm);
        }

        const response = await fetch(`/api/artworks?${params.toString()}`);
        if (response.ok) {
          const data = await response.json();
          setHasMore(data.artworks && data.artworks.length > 0);
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error checking for more artworks after reset:", error);
        setHasMore(false);
      }
    };

    checkHasMoreAfterReset();
  }, [initialArtworks, initialSearchTerm, searchParams]);

  // Загрузка следующих артов
  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        offset: offset.toString(),
        limit: infiniteScrollPerPage.toString(),
      });
      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await fetch(`/api/artworks?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch artworks");
      }

      const data = await response.json();
      const newArtworks = data.artworks || [];

      if (newArtworks.length > 0) {
        setArtworks((prev) => [...prev, ...newArtworks]);
        setOffset((prev) => prev + newArtworks.length);
        setHasMore(data.hasMore);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more artworks:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, offset, searchTerm]);

  // Intersection Observer для отслеживания прокрутки
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "100px", // Начинаем загрузку за 100px до конца
      }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, loadMore]);

  // Фильтрация для исключения легенд
  const filteredArtworks = artworks.filter((artwork) => !artwork.isLegend);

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

          {/* Элемент для отслеживания прокрутки */}
          {isMounted && (
            <div ref={observerTarget} className="mt-12 py-12 border-t border-[#825A6D]/30 flex items-center justify-center">
              {isLoading && (
                <div className="text-center w-full">
                  <div className="inline-flex items-center justify-center mb-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#825A6D]/20 border-t-[#825A6D] border-r-[#825A6D]"></div>
                  </div>
                  <p className="text-base font-medium text-foreground">Loading more artworks...</p>
                  <p className="mt-1 text-sm text-muted-foreground">Please wait while we fetch more amazing art</p>
                </div>
              )}
              {!isLoading && !hasMore && filteredArtworks.length > 0 && (
                <div className="text-center px-6 py-8 border-2 border-[#825A6D]/40 rounded-xl bg-card/50 w-full">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#825A6D]/10 mb-4">
                    <svg className="w-6 h-6 text-[#825A6D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-base font-semibold text-foreground mb-1">You've reached the end of the collection</p>
                  <p className="text-sm text-muted-foreground">Thank you for exploring all the amazing artworks!</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}