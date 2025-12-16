// src/components/AdminArtworksGrid.tsx

"use client";

import { EyeOff, Eye, Trash2, ShieldCheck, Star, StarOff, SquareMousePointer, ExternalLink, Edit } from "lucide-react";
import { useState, useTransition, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sanitizeUrl, extractXHandle, createXProfileUrl } from "@/lib/url-sanitizer";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Artwork } from "@/lib/data";
import { approveArtwork, deleteArtwork, hideArtwork, unhideArtwork } from "@/app/admin/actions";
import { AdminEditArtModal } from "@/components/AdminEditArtModal";

interface AdminArtworksGridProps {
  initialArtworks: Artwork[];
  filter: string;
  adminInfiniteScrollPerPage: number;
}

export function AdminArtworksGrid({
  initialArtworks,
  filter,
  adminInfiniteScrollPerPage,
}: AdminArtworksGridProps) {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const currentFilter = searchParams.get("filter") || filter;
  
  const [artworks, setArtworks] = useState<Artwork[]>(initialArtworks);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isPending, startTransition] = useTransition();
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(initialArtworks.length);
  const [isMounted, setIsMounted] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);
  const router = useRouter();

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
          limit: "1",
          filter: currentFilter,
        });
        if (searchTerm) {
          params.append("search", searchTerm);
        }

        const response = await fetch(`/api/admin/artworks?${params.toString()}`);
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

  // Сброс при изменении фильтра или поиска
  useEffect(() => {
    setArtworks(initialArtworks);
    setOffset(initialArtworks.length);
    setSelectedIds([]);
    
    // Проверяем, есть ли еще арты после сброса
    const checkHasMoreAfterReset = async () => {
      if (initialArtworks.length === 0) {
        setHasMore(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          offset: initialArtworks.length.toString(),
          limit: "1",
          filter: currentFilter,
        });
        const currentSearchTerm = searchParams.get("search") || "";
        if (currentSearchTerm) {
          params.append("search", currentSearchTerm);
        }

        const response = await fetch(`/api/admin/artworks?${params.toString()}`);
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
  }, [initialArtworks, currentFilter, searchParams]);

  // Загрузка следующих артов
  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        offset: offset.toString(),
        limit: adminInfiniteScrollPerPage.toString(),
        filter: currentFilter,
      });
      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await fetch(`/api/admin/artworks?${params.toString()}`);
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
  }, [isLoading, hasMore, offset, currentFilter, searchTerm, adminInfiniteScrollPerPage]);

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
        rootMargin: "100px",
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

  useEffect(() => {
    setArtworks(initialArtworks);
    setSelectedIds([]);
  }, [initialArtworks]);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((selectedId) => selectedId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const allIds = artworks.map((art) => art.id);
    setSelectedIds((prev) => (prev.length === allIds.length ? [] : allIds));
  };

  const handleGroupApprove = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to approve ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          const updatedArtworks = await approveArtwork(selectedIds);
          const updatedWithCreatedAt = updatedArtworks.map((art: Artwork) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(updatedWithCreatedAt);
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error("Error approving artworks:", error);
          alert("Failed to approve artworks");
        }
      });
    }
  };

  const handleGroupDelete = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          await deleteArtwork(selectedIds);
          setArtworks((prev) => prev.filter((art) => !selectedIds.includes(art.id)));
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error("Error deleting artworks:", error);
          alert("Failed to delete artworks");
        }
      });
    }
  };

  const handleGroupHide = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to hide ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          const updatedArtworks = await hideArtwork(selectedIds);
          const updatedWithCreatedAt = updatedArtworks.map((art: Artwork) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(updatedWithCreatedAt);
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error("Error hiding artworks:", error);
          alert("Failed to hide artworks");
        }
      });
    }
  };

  const handleGroupUnhide = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to unhide ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          const updatedArtworks = await unhideArtwork(selectedIds);
          const updatedWithCreatedAt = updatedArtworks.map((art: Artwork) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(updatedWithCreatedAt);
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error("Error unhiding artworks:", error);
          alert("Failed to unhide artworks");
        }
      });
    }
  };

  const handleApprove = async (id: number) => {
    if (confirm("Are you sure you want to approve this artwork?")) {
      startTransition(async () => {
        try {
          const updatedArtworks = await approveArtwork([id]);
          const updated = updatedArtworks[0];
          setArtworks((prev) =>
            prev.map((art) =>
              art.id === id
                ? { ...updated, createdAt: updated.createdAt || art.createdAt }
                : art
            )
          );
          router.refresh();
        } catch (error) {
          console.error("Error approving artwork:", error);
          alert("Failed to approve artwork");
        }
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this artwork?")) {
      startTransition(async () => {
        try {
          await deleteArtwork([id]);
          setArtworks((prev) => prev.filter((art) => art.id !== id));
          router.refresh();
        } catch (error) {
          console.error("Error deleting artwork:", error);
          alert("Failed to delete artwork");
        }
      });
    }
  };

  const handleHide = async (id: number) => {
    if (confirm("Are you sure you want to hide this artwork?")) {
      startTransition(async () => {
        try {
          const updatedArtworks = await hideArtwork([id]);
          const updated = updatedArtworks[0];
          setArtworks((prev) =>
            prev.map((art) =>
              art.id === id
                ? { ...updated, createdAt: updated.createdAt || art.createdAt }
                : art
            )
          );
          router.refresh();
        } catch (error) {
          console.error("Error hiding artwork:", error);
          alert("Failed to hide artwork");
        }
      });
    }
  };

  const handleUnhide = async (id: number) => {
    if (confirm("Are you sure you want to unhide this artwork?")) {
      startTransition(async () => {
        try {
          const updatedArtworks = await unhideArtwork([id]);
          const updated = updatedArtworks[0];
          setArtworks((prev) =>
            prev.map((art) =>
              art.id === id
                ? { ...updated, createdAt: updated.createdAt || art.createdAt }
                : art
            )
          );
          router.refresh();
        } catch (error) {
          console.error("Error unhiding artwork:", error);
          alert("Failed to unhide artwork");
        }
      });
    }
  };

  const handleEdit = (id: number) => {
    const artwork = artworks.find((art) => art.id === id);
    if (artwork) {
      setEditingArtwork(artwork);
      setIsEditModalOpen(true);
    }
  };

  const handleEditSuccess = () => {
    router.refresh();
  };

  const selectedArtworks = artworks.filter((art) => selectedIds.includes(art.id));
  const canApprove = selectedArtworks.some((art) => !art.isApproved);
  const canHide = selectedArtworks.some((art) => art.isApproved && !art.isHidden);
  const canUnhide = selectedArtworks.some((art) => art.isHidden);
  const canDelete = selectedIds.length > 0;
  const canSetLegend = selectedArtworks.some((art) => !art.isLegend);
  const canRemoveLegend = selectedArtworks.some((art) => art.isLegend);

  const allSelected = selectedIds.length === artworks.length;

  return (
    <>
      <div className="flex justify-center mb-9">
        <Button
          onClick={toggleSelectAll}
          className="w-full md:w-auto bg-blue-600 text-white hover:bg-blue-700"
          disabled={isPending || artworks.length === 0}
        >
          <SquareMousePointer className="w-4 h-4" />
          {allSelected ? "Unselect All Arts in 1 Click" : "Select All Arts in 1 Click"}
        </Button>
      </div>
      {selectedIds.length > 0 && (
        <div className="mb-6 flex flex-col md:flex-row gap-2 justify-center top-0 z-10 pb-4 px-4">
          {canApprove && (
            <Button
              onClick={handleGroupApprove}
              disabled={isPending}
              className="w-full md:w-auto bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <ShieldCheck className="w-4 h-4" />
              Approve Selected ({selectedIds.length})
            </Button>
          )}
          {canHide && (
            <Button
              onClick={handleGroupHide}
              disabled={isPending}
              className="w-full md:w-auto bg-amber-700 text-white hover:bg-amber-800"
            >
              <EyeOff className="w-4 h-4" />
              Hide Selected ({selectedIds.length})
            </Button>
          )}
          {canUnhide && (
            <Button
              onClick={handleGroupUnhide}
              disabled={isPending}
              className="w-full md:w-auto bg-teal-600 text-white hover:bg-teal-700"
            >
              <Eye className="w-4 h-4" />
              Show Selected ({selectedIds.length})
            </Button>
          )}
          {canDelete && (
            <Button
              onClick={handleGroupDelete}
              disabled={isPending}
              variant="outline"
              className="bg-red-800 text-white border-red-800 hover:bg-red-900 hover:border-red-900 w-full md:w-auto"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedIds.length})
            </Button>
          )}
        </div>
      )}
      {artworks.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">No artworks found</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Try adjusting your search or upload some artworks.
          </p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {artworks.map((artwork) => (
              <Card
                key={artwork.id}
                className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col border-2 border-[#825A6D]/50 hover:border-[#825A6D] group bg-card relative"
              >
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(artwork.id)}
                    onChange={() => toggleSelection(artwork.id)}
                    disabled={isPending}
                    className="h-5 w-5"
                  />
                </div>
                <div className="relative w-full aspect-square">
                  {artwork.image ? (
                    <a
                      href={artwork.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:scale-125 hover:opacity-60 hover:shadow-lg transition-all duration-300"
                    >
                      <Image
                        src={artwork.image}
                        alt={artwork.title}
                        fill
                        className="object-cover hover:-translate-y-1 transition-transform duration-300"
                      />
                    </a>
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <span>No Image</span>
                    </div>
                  )}
                </div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl font-semibold text-foreground">{artwork.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow pb-3">
                  <CardDescription className="line-clamp-3 text-base text-muted-foreground">
                    {artwork.description || "No description provided."}
                  </CardDescription>
                </CardContent>
                <CardFooter className="text-sm text-muted-foreground flex flex-col items-start gap-2 pt-3 border-t border-border/60">
                  <div className="mb-3">
                    <span className="font-bold">By</span>{" "}
                    {artwork.xPostUrl ? (
                      (() => {
                        // Безопасно извлекаем handle из xPostUrl
                        const handle = extractXHandle(artwork.xPostUrl);
                        const profileUrl = handle ? createXProfileUrl(handle) : null;
                        
                        // Безопасно санитизируем URL перед использованием
                        const safeProfileUrl = profileUrl || sanitizeUrl(artwork.xPostUrl);
                        
                        if (safeProfileUrl) {
                          return (
                            <a
                              href={safeProfileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-foreground hover:text-[#825A6D] transition-colors font-medium underline decoration-dotted underline-offset-2"
                            >
                              {artwork.username}
                            </a>
                          );
                        }
                        
                        // Если URL невалиден, просто показываем username без ссылки
                        return <span>{artwork.username}</span>;
                      })()
                    ) : (
                      artwork.username
                    )}
                  </div>
                  {artwork.xPostUrl && (() => {
                    // Безопасно санитизируем URL перед использованием
                    const safeXPostUrl = sanitizeUrl(artwork.xPostUrl);
                    
                    if (safeXPostUrl) {
                      return (
                        <div className="mb-3">
                          <a
                            href={safeXPostUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span className="font-medium">Link to X proof</span>
                          </a>
                        </div>
                      );
                    }
                    
                    // Если URL невалиден, не показываем ссылку
                    return null;
                  })()}
                  <div className="font-bold mb-3">
                    Status: {artwork.isApproved ? "Approved" : "Pending"}{" "}
                    {artwork.isHidden && "(Hidden)"}{" "}
                    {artwork.isLegend && "(Legend)"}
                  </div>
                  <div>
                    <span className="font-bold">Uploaded (UTC):</span> {(() => {
                      if (!artwork.createdAt) return "N/A";
                      const date = new Date(artwork.createdAt);
                      date.setHours(date.getHours() - 7);
                      return isNaN(date.getTime()) ? "N/A" : date.toLocaleString("en-GB", {
                        timeZone: "Asia/Novosibirsk",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      });
                    })()}
                  </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <Button
                      size="sm"
                      className="bg-[#825A6D] hover:bg-[#825A6D]/90 text-white"
                      onClick={() => handleEdit(artwork.id)}
                      disabled={isPending}
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                    {!artwork.isApproved && (
                      <Button
                        size="sm"
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                        onClick={() => handleApprove(artwork.id)}
                        disabled={isPending}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Approve
                      </Button>
                    )}
                    {artwork.isApproved && !artwork.isHidden && (
                      <Button
                        size="sm"
                        className="bg-amber-700 text-white hover:bg-amber-800"
                        onClick={() => handleHide(artwork.id)}
                        disabled={isPending}
                      >
                        <EyeOff className="w-4 h-4" />
                        Hide
                      </Button>
                    )}
                    {artwork.isHidden && (
                      <Button
                        size="sm"
                        className="bg-teal-600 text-white hover:bg-teal-700"
                        onClick={() => handleUnhide(artwork.id)}
                        disabled={isPending}
                      >
                        <Eye className="w-4 h-4" />
                        Show
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(artwork.id)}
                      disabled={isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </CardFooter>
              </Card>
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
              {!isLoading && !hasMore && artworks.length > 0 && (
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
      <AdminEditArtModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingArtwork(null);
        }}
        artwork={editingArtwork}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}
