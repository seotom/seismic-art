// src/components/AdminSubmitArtModal.tsx
// Упрощенная версия модального окна загрузки артов для админа (без лимитов и проверок ролей)

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X, FilePlus2, Upload } from "lucide-react";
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
        }, 6000);
      } else {
        setTimeout(() => {
          onClose();
          window.location.reload();
        }, 6000);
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
      <div className="bg-card rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4 border border-border">
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FilePlus2 className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Upload New Artwork</h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isSubmitted ? (
            <div className="text-center py-8">
              <p className="text-lg text-green-500 mb-2">✓ Artwork uploaded successfully!</p>
              <p className="text-sm text-muted-foreground">
                Now the last step - approve uploaded artwork.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Artwork Image <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    required
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex items-center justify-center gap-2 w-full p-3 border border-[#825A6D]/40 rounded-md bg-background hover:border-[#825A6D] cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {file ? file.name : "Choose file or drag and drop"}
                    </span>
                  </label>
                </div>
                {preview && (
                  <div className="mt-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-w-full max-h-64 rounded-md border border-border"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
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
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Author Username <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={discordUsername || ""}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  placeholder="Enter author username"
                  required
                />
              </div>

              {error && (
                <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md border border-destructive/20">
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
                  className="bg-[#825A6D] hover:bg-[#825A6D]/90 text-white"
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

