// src/components/AdminEditArtModal.tsx

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X, Edit } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Artwork } from "@/lib/data";

interface AdminEditArtModalProps {
  isOpen: boolean;
  onClose: () => void;
  artwork: Artwork | null;
  onSuccess?: () => void;
}

export function AdminEditArtModal({ isOpen, onClose, artwork, onSuccess }: AdminEditArtModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [username, setUsername] = useState("");
  const [xPostUrl, setXPostUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (artwork) {
      setTitle(artwork.title || "");
      setDescription(artwork.description || "");
      setUsername(artwork.username || "");
      setXPostUrl(artwork.xPostUrl || "");
      setError(null);
    }
  }, [artwork, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artwork) return;

    if (!title.trim() || !username.trim()) {
      setError("Title and Author Username are required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/update-artwork", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: artwork.id,
          title: title.trim(),
          description: description.trim(),
          username: username.trim(),
          xPostUrl: xPostUrl.trim() || null,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update artwork");
      }

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (error) {
      console.error("Error updating artwork:", error);
      setError(error instanceof Error ? error.message : "Failed to update artwork");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!artwork) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px] max-h-[80vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            Edit Artwork
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter artwork title"
              required
              className="bg-background"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description (optional)
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter artwork description"
              rows={4}
              className="bg-background resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              X Post URL (optional)
            </label>
            <Input
              type="url"
              value={xPostUrl}
              onChange={(e) => setXPostUrl(e.target.value)}
              placeholder="https://x.com/username/status/..."
              className="bg-background"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Author Username <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter author username"
              required
              className="bg-background"
            />
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md border border-destructive/20">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-[#825A6D]/40 hover:border-[#825A6D]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !title.trim() || !username.trim()}
              className="flex-1 bg-[#825A6D] hover:bg-[#825A6D]/90 text-white"
            >
              {isSubmitting ? "Updating..." : "Update Artwork"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

