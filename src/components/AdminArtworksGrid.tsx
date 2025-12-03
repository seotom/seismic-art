// src/components/AdminArtworksGrid.tsx

"use client";

import { EyeOff, Eye, Trash2, ShieldCheck, Star, StarOff, SquareMousePointer, ExternalLink, Edit } from "lucide-react";
import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import Link from "next/link";
import { AdminEditArtModal } from "@/components/AdminEditArtModal";

interface AdminArtworksGridProps {
  initialArtworks: Artwork[];
  filter: string;
  currentPage: number;
  totalPages: number;
  perPage: number;
}

export function AdminArtworksGrid({
  initialArtworks,
  filter,
  currentPage,
  totalPages,
  perPage,
}: AdminArtworksGridProps) {
  const [artworks, setArtworks] = useState<Artwork[]>(initialArtworks);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isPending, startTransition] = useTransition();
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setArtworks(initialArtworks);
    setSelectedIds([]);
  }, [initialArtworks]);

  const applyFilter = (arts: Artwork[]) => {
    switch (filter.toLowerCase()) {
      case "approved":
        return arts.filter((art) => art.isApproved && !art.isHidden);
      case "hidden":
        return arts.filter((art) => art.isHidden);
      case "pending":
        return arts.filter((art) => !art.isApproved && !art.isHidden);
      case "all":
      default:
        return arts;
    }
  };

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
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedArtworks = await deleteArtwork(selectedIds);
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error("Error unhiding artworks:", error);
          alert("Failed to unhide artworks");
        }
      });
    }
  };

  const handleGroupSetLegend = async (setLegend: boolean) => {
    if (selectedIds.length === 0) return;
    const action = setLegend ? "select as legends" : "remove from legends";
    if (confirm(`Are you sure you want to ${action} ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          const response = await fetch("/api/set-legend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: selectedIds, setLegend }),
          });

          if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || `Failed to ${action}`);
          }

          const updatedArtworks = artworks.map((art) =>
            selectedIds.includes(art.id) ? { ...art, isLegend: setLegend } : art
          );
          setArtworks(applyFilter(updatedArtworks));
          setSelectedIds([]);
          router.refresh();
        } catch (error) {
          console.error(`Error ${action} artworks:`, error);
          alert(`Failed to ${action} artworks`);
        }
      });
    }
  };

  const handleApprove = async (id: number) => {
    if (confirm("Are you sure you want to approve this artwork?")) {
      startTransition(async () => {
        try {
          const updatedArtworks = await approveArtwork(id);
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedArtworks = await deleteArtwork(id);
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedArtworks = await hideArtwork(id);
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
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
          const updatedArtworks = await unhideArtwork(id);
          const updatedWithCreatedAt = updatedArtworks.map((art) => ({
            ...art,
            createdAt: art.createdAt || artworks.find((a) => a.id === art.id)?.createdAt || "",
          }));
          setArtworks(applyFilter(updatedWithCreatedAt));
          router.refresh();
        } catch (error) {
          console.error("Error unhiding artwork:", error);
          alert("Failed to unhide artwork");
        }
      });
    }
  };

  const handleSetLegend = async (id: number, setLegend: boolean) => {
    const action = setLegend ? "select as legend" : "remove from legends";
    if (confirm(`Are you sure you want to ${action} this artwork?`)) {
      startTransition(async () => {
        try {
          const response = await fetch("/api/set-legend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: [id], setLegend }),
          });

          if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || `Failed to ${action}`);
          }

          const updatedArtworks = artworks.map((art) =>
            art.id === id ? { ...art, isLegend: setLegend } : art
          );
          setArtworks(applyFilter(updatedArtworks));
          router.refresh();
        } catch (error) {
          console.error(`Error ${action} artwork:`, error);
          alert(`Failed to ${action} artwork`);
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

  const handlePageChange = (newPage: number) => {
    startTransition(() => {
      const url = new URLSearchParams(window.location.search);
      url.set("page", newPage.toString());
      router.push(`/admin?${url.toString()}`);
    });
  };

  const allSelected = selectedIds.length === artworks.length;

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
          {/* Закомментировано - функционал Legends отключен */}
          {/* {canSetLegend && (
            <Button
              onClick={() => handleGroupSetLegend(true)}
              disabled={isPending}
              className="w-full md:w-auto bg-purple-600 text-white hover:bg-purple-700"
            >
              <Star className="w-4 h-4" />
              Select as Legend ({selectedIds.length})
            </Button>
          )}
          {canRemoveLegend && (
            <Button
              onClick={() => handleGroupSetLegend(false)}
              disabled={isPending}
              className="w-full md:w-auto bg-purple-800 text-white hover:bg-purple-900"
            >
              <Star className="w-4 h-4" />
              Remove from Legends ({selectedIds.length})
            </Button>
          )} */}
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
                        // Извлекаем handle из xPostUrl для создания ссылки на профиль
                        const handleMatch = artwork.xPostUrl.match(/(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/([^\/\?]+)/i);
                        const handle = handleMatch ? handleMatch[1] : null;
                        const profileUrl = handle ? `https://x.com/${handle}` : artwork.xPostUrl;
                        
                        return (
                          <a
                            href={profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-foreground hover:text-[#825A6D] transition-colors font-medium underline decoration-dotted underline-offset-2"
                          >
                            {artwork.username}
                          </a>
                        );
                      })()
                    ) : (
                      artwork.username
                    )}
                  </div>
                  {artwork.xPostUrl && (
                    <div className="mb-3">
                      <a
                        href={artwork.xPostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="font-medium">Link to X proof</span>
                      </a>
                    </div>
                  )}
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
                    {/* Закомментировано - функционал Legends отключен */}
                    {/* <Button
                      size="sm"
                      className={`text-white ${artwork.isLegend ? "bg-sky-900 hover:bg-sky-950" : "bg-sky-700 hover:bg-sky-800"}`}
                      onClick={() => handleSetLegend(artwork.id, !artwork.isLegend)}
                      disabled={isPending}
                    >
                      {artwork.isLegend ? (
                        <StarOff className="w-4 h-4" />
                      ) : (
                        <Star className="w-4 h-4" />
                      )}
                      {artwork.isLegend ? "Remove from Legends" : "Select as Legend"}
                    </Button> */}
                  </div>
                </CardFooter>
              </Card>
            ))}
          </section>

          <div className="mt-12 py-12 border-t border-[#825A6D]/30 flex justify-center items-center gap-3">
            {startPage > 1 && (
              <Link 
                href={`/admin?page=1`} 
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
                  href={`/admin?page=${page}`}
                  className="px-4 py-2 border border-[#825A6D]/40 rounded-md text-muted-foreground hover:text-[#825A6D] hover:border-[#825A6D] transition-colors"
                >
                  {page}
                </Link>
              )
            ))}
            {hasRightEllipsis && <span className="px-3 text-muted-foreground">...</span>}
            {endPage < totalPages && (
              <Link 
                href={`/admin?page=${totalPages}`} 
                className="px-4 py-2 border border-[#825A6D]/40 rounded-md text-muted-foreground hover:text-[#825A6D] hover:border-[#825A6D] transition-colors"
              >
                {totalPages}
              </Link>
            )}
          </div>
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