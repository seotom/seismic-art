// src/components/AdminSubmitArtModal.tsx
// Упрощенная версия модального окна загрузки артов для админа (без лимитов и проверок ролей)

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X, FilePlus2 } from "lucide-react";
import { useState, useEffect } from "react";

interface AdminSubmitArtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AdminSubmitArtModal({ isOpen, onClose, onSuccess }: AdminSubmitArtModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [artName, setArtName] = useState("");
  const [description, setDescription] = useState("");
  const [xPostUrl, setXPostUrl] = useState("");
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const cookieDiscordUsername = document.cookie
        .split("; ")
        .find((row) => row.startsWith("discord_username="))
        ?.split("=")[1];
      setDiscordUsername(cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setPreview(null);
      setArtName("");
      setDescription("");
      setXPostUrl("");
      setIsSubmitting(false);
      setIsSubmitted(false);
      setError(null);
    }
  }, [isOpen]);

  // Функция для извлечения X handle из URL
  const extractXHandle = (url: string): string | null => {
    if (!url) return null;
    
    try {
      // Паттерны для X/Twitter URL
      // https://x.com/username/status/...
      // https://twitter.com/username/status/...
      // x.com/username/status/...
      // twitter.com/username/status/...
      const pattern = /(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/([^\/\?]+)/i;
      const match = url.match(pattern);
      
      if (match && match[1]) {
        return `@${match[1]}`;
      }
      
      return null;
    } catch (error) {
      console.error("Error extracting X handle:", error);
      return null;
    }
  };

  const handleXPostUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setXPostUrl(url);
    
    // Если URL заполнен, извлекаем handle и подставляем в Author Username
    if (url) {
      const handle = extractXHandle(url);
      if (handle) {
        // Всегда обновляем Author Username, если извлекли handle из URL
        setDiscordUsername(handle);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !artName || !discordUsername) {
      setError("Please fill all required fields");
      return;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 10) {
      setError("File size exceeds 10 MB limit. Try to compress it.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", artName);
      formData.append("description", description);
      formData.append("discord_username", discordUsername);
      if (xPostUrl) {
        formData.append("x_post_url", xPostUrl);
      }

      const response = await fetch("/api/upload-art", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to upload artwork");
      }

      setIsSubmitted(true);
      setFile(null);
      setPreview(null);
      setArtName("");
      setDescription("");
      setXPostUrl("");
      
      // Вызываем callback для обновления списка артов
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
      } else {
        setTimeout(() => {
          onClose();
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error("Error uploading artwork:", error);
      setError(error instanceof Error ? error.message : "Failed to upload artwork");
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
        <div className="sticky top-0 bg-white dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FilePlus2 className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Upload New Artwork</h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="text-green-600 dark:text-green-400 text-lg font-semibold mb-2">
                Artwork uploaded successfully!
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                The artwork is now pending approval.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Artwork Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full p-2 border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-700"
                  required
                />
                {preview && (
                  <div className="mt-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-w-full max-h-64 rounded-md border border-zinc-300 dark:border-zinc-600"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <Input
                  type="text"
                  value={artName}
                  onChange={(e) => setArtName(e.target.value)}
                  placeholder="Enter artwork title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description (optional)</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter artwork description"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">X Post URL (optional)</label>
                <Input
                  type="url"
                  value={xPostUrl}
                  onChange={handleXPostUrlChange}
                  placeholder="https://x.com/username/status/..."
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  X handle will be automatically extracted and filled in Author Username field
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Author Username *</label>
                <Input
                  type="text"
                  value={discordUsername || ""}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  placeholder="Enter author username"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-4 py-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  {isSubmitting ? "Uploading..." : "Upload Artwork"}
                </Button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

