// src/components/AdminArtworksGrid.tsx

"use client";

import { EyeOff, Eye, Trash2, ShieldCheck, Star, StarOff } from "lucide-react";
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

  // Групповые действия
  const handleGroupApprove = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to approve ${selectedIds.length} artworks?`)) {
      startTransition(async () => {
        try {
          const updatedArtworks = await approveArtwork(selectedIds);
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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

          // Предполагаем, что обновление не возвращает полный список, используем существующие данные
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

  // Индивидуальные действия
  const handleApprove = async (id: number) => {
    if (confirm("Are you sure you want to approve this artwork?")) {
      startTransition(async () => {
        try {
          const updatedArtworks = await approveArtwork(id);
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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
          // Убедимся, что updatedArtworks содержит createdAt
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

          // Обновляем локально, сохраняя createdAt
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

  return (
    <>
      {selectedIds.length > 0 && (
        <div className="mb-6 flex flex-col md:flex-row gap-2 justify-center top-0 z-10 bg-zinc-100 dark:bg-zinc-900 pb-4 px-4">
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
          {canSetLegend && (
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
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artworks.map((artwork) => (
              <Card
                key={artwork.id}
                className="overflow-hidden hover:shadow-lg transition-shadow h-full relative"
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
                <CardHeader>
                  <CardTitle className="text-lg">{artwork.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="line-clamp-3">
                    {artwork.description}
                  </CardDescription>
                </CardContent>
                <CardFooter className="text-xs text-zinc-500 italic flex flex-col items-start gap-2">
                  <div className="mb-3">
                    <span className="font-bold">By</span> {artwork.username}
                  </div>
                  <div className="font-bold mb-3">
                    Status: {artwork.isApproved ? "Approved" : "Pending"}{" "}
                    {artwork.isHidden && "(Hidden)"}{" "}
                    {artwork.isLegend && "(Legend)"}
                  </div>
                  <div>
                  <span className="font-bold">Uploaded (UTC):</span> {(() => {
                    const date = new Date(artwork.createdAt);
                    date.setHours(date.getHours()- 7);
                    return date.toLocaleString("en-GB", {
                      timeZone: "Asia/Novosibirsk",
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: false, // 24-часовой формат
                    });
                  })()}
                </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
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
                    <Button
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
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </section>

          <div className="mt-12 pt-12 border-t border-zinc-200 dark:border-zinc-800 flex justify-center items-center gap-4">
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