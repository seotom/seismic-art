// src/components/SubmitArtModal.tsx

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useState, useEffect } from "react";

interface SubmitArtModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubmitArtModal({ isOpen, onClose }: SubmitArtModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [artName, setArtName] = useState("");
  const [description, setDescription] = useState("");
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);
  const [discordId, setDiscordId] = useState<string | null>(null);
  const [hasArtSubmissionRole, setHasArtSubmissionRole] = useState<boolean>(false);
  const [uploadLimit, setUploadLimit] = useState<number>(0);
  const [submittedCount, setSubmittedCount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [preview, setPreview] = useState<string | null>(null); // Состояние для предпросмотра

  const SEISMIC_SERVER_INVITE = "https://discord.gg/your-seismic-server"; // Замени на реальную ссылку

  const getDiscordUsernameFromCookies = () => {
    const cookieDiscordUsername = document.cookie
      .split("; ")
      .find((row) => row.startsWith("discord_username="))
      ?.split("=")[1];
    return cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null;
  };

  const getDiscordIdFromCookies = () => {
    const cookieDiscordId = document.cookie
      .split("; ")
      .find((row) => row.startsWith("discord_id="))
      ?.split("=")[1];
    return cookieDiscordId || null;
  };

  const getHasArtSubmissionRoleFromCookies = () => {
    const cookieHasArtSubmissionRole = document.cookie
      .split("; ")
      .find((row) => row.startsWith("has_art_submission_role="))
      ?.split("=")[1];
    return cookieHasArtSubmissionRole === "true";
  };

  const getUploadLimitFromCookies = () => {
    const cookieUploadLimit = document.cookie
      .split("; ")
      .find((row) => row.startsWith("upload_limit="))
      ?.split("=")[1];
    const parsedLimit = parseInt(cookieUploadLimit || "0", 10);
    return isNaN(parsedLimit) ? 0 : parsedLimit;
  };

  const getSubmittedCountFromCookies = () => {
    const cookieSubmittedCount = document.cookie
      .split("; ")
      .find((row) => row.startsWith("submitted_count="))
      ?.split("=")[1];
    const parsedCount = parseInt(cookieSubmittedCount || "0", 10);
    return isNaN(parsedCount) ? 0 : parsedCount;
  };

  const updateSubmittedCount = async () => {
    try {
      const response = await fetch("/api/update-submitted-count", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server response is not JSON");
      }

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update submitted count");
      }

      const newSubmittedCount = result.submittedCount ?? 0;
      const newUploadLimit = result.upload_limit ?? 0;

      setSubmittedCount(newSubmittedCount);
      setUploadLimit(newUploadLimit);
      // Обновляем cookies на клиентской стороне для согласованности
      document.cookie = `submitted_count=${newSubmittedCount}; path=/; maxAge=${60 * 60 * 24 * 7}; secure; sameSite=strict`;
      document.cookie = `upload_limit=${newUploadLimit}; path=/; maxAge=${60 * 60 * 24 * 7}; secure; sameSite=strict`;
      return newSubmittedCount;
    } catch (error) {
      console.error("Error updating submitted count:", error);
      setError(error instanceof Error ? error.message : "Failed to update submitted count");
      return null;
    }
  };

  // Первый useEffect: инициализация состояния и синхронизация
  useEffect(() => {
    if (isOpen) {
      const initializeModal = async () => {
        setIsLoading(true);

        const username = getDiscordUsernameFromCookies();
        const discordId = getDiscordIdFromCookies();
        const hasRole = getHasArtSubmissionRoleFromCookies();

        setDiscordUsername(username);
        setDiscordId(discordId);
        setHasArtSubmissionRole(hasRole);

        // Синхронизируем submittedCount и upload_limit с базой
        if (discordId) {
          const newSubmittedCount = await updateSubmittedCount();
          if (newSubmittedCount === null) {
            setSubmittedCount(0);
            setUploadLimit(0);
          }
        } else {
          setSubmittedCount(0);
          setUploadLimit(0);
        }

        if (username && !hasRole) {
          setError(
            "You need the 'Magnitude 1.0' or higher role to submit art. Join the Seismic server and react to the message in #welcome to get the role."
          );
        } else {
          setError(null);
        }

        setIsLoading(false);
      };

      initializeModal();
    }
  }, [isOpen]);

  // Второй useEffect: сброс состояния при закрытии модального окна
  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setPreview(null); // Сброс предпросмотра
      setArtName("");
      setDescription("");
      setDiscordUsername(null);
      setDiscordId(null);
      setHasArtSubmissionRole(false);
      setUploadLimit(0);
      setSubmittedCount(0);
      setIsSubmitting(false);
      setIsSubmitted(false);
      setError(null);
      setIsLoading(true);
    }
  }, [isOpen]);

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

  const handleLoginWithDiscord = () => {
    window.location.href = "/api/auth/discord";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !artName || !description || !discordUsername || !discordId) {
      setError("Please log in with Discord and fill all fields");
      return;
    }

    if (!hasArtSubmissionRole) {
      setError(
        "You need the 'Magnitude 1.0' or higher role to submit art. Join the Seismic server and react to the message in #welcome to get the role."
      );
      return;
    }

    if (submittedCount >= uploadLimit) {
      return;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 10) {
      setError("File size exceeds 10 Mb limit");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", artName);
      formData.append("description", description);
      formData.append("discord_username", discordUsername);

      const response = await fetch("/api/upload-art", {
        method: "POST",
        body: formData,
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server response is not JSON");
      }

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to upload artwork");
      }

      const newSubmittedCount = await updateSubmittedCount();
      if (newSubmittedCount !== null) {
        if (newSubmittedCount >= uploadLimit) {
          // Лимит обрабатывается в блоке "Limit Reached"
        }
      }

      setIsSubmitted(true);
      setFile(null);
      setPreview(null); // Сброс предпросмотра после успешной загрузки
      setArtName("");
      setDescription("");
      setError(null);
      setTimeout(() => {
        setIsSubmitted(false);
        onClose();
      }, 3000);
    } catch (error) {
      console.error("Error submitting artwork:", error);
      setError(error instanceof Error ? error.message : "Failed to submit artwork");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = file && artName && description && discordUsername && !isSubmitting;
  const remainingUploads = uploadLimit - submittedCount;

  if (!isOpen) return null;

  const isLimitReached = submittedCount >= uploadLimit;

  return (
    <div
      className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0"
      }`}
      style={{ opacity: isOpen ? 1 : 0 }}
    >
      <div
        className={`bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-lg w-full max-w-md transform transition-all duration-300 overflow-y-auto max-h-[96vh] ${
          isOpen ? "translate-y-0 opacity-100" : "-translate-y-10 opacity-0"
        }`}
        style={{ transform: isOpen ? "translateY(0)" : "translateY(-2.5rem)", opacity: isOpen ? 1 : 0 }}
      >
        {isLoading ? (
          <div className="text-center p-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Loading...</p>
          </div>
        ) : isSubmitted ? (
          <div className="text-center p-4 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
            <h2 className="text-xl font-semibold mb-2">Success!</h2>
            <p className="text-sm">Artwork submitted successfully! It will be reviewed soon.</p>
          </div>
        ) : !discordUsername ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Submit Your Art</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Please log in with Discord to submit your artwork.
            </p>
            <Button variant="outline" onClick={handleLoginWithDiscord} className="w-full border-zinc-500">
              Login with Discord
            </Button>
            <Button variant="outline" onClick={onClose} className="w-full border-zinc-500">
              Cancel
            </Button>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Submit Your Art</h2>
              <Button variant="ghost" size="icon" onClick={onClose} disabled={isSubmitting}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-base text-zinc-600 dark:text-zinc-400 mb-5">
              Please follow these simple rules:
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 italic">
              <ul>
                <li className="mb-1">1. Make sure you're <u>not using AI</u> generation art</li>
                <li className="mb-1">2. File size max. <u>10 Mb</u></li>
                <li className="mb-1">3. All submitted work will be checked <u>manually</u></li>
                <li className="mb-1">
                  4. You can submit up to <u>{remainingUploads}</u> more artworks ({submittedCount} submitted out of {uploadLimit} for your role)
                </li>
              </ul>
            </p>
            {error && <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>}
            {isLimitReached ? (
              <div className="text-center p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
                <h3 className="text-lg font-semibold mb-2">Limit Reached</h3>
                <p className="text-sm">
                  You have reached the maximum limit of {uploadLimit} artworks for your role.
                </p>
                <Button variant="outline" onClick={onClose} className="mt-4">
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="file"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Upload your art:
                  </label>
                  <Input
                    id="file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full border border-zinc-300 dark:border-zinc-600"
                    disabled={isSubmitting}
                  />
                  {preview && (
                    <div className="mt-3">
                      <p className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Art preview:</p>
                      <a href={preview} target="_blank">
                        <img src={preview} alt="Artwork Preview" className="max-w-[100px] max-h-[100px] mt-1" />
                      </a>
                    </div>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="artName"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Art name:
                  </label>
                  <Input
                    id="artName"
                    type="text"
                    value={artName}
                    onChange={(e) => setArtName(e.target.value)}
                    placeholder="Enter art name"
                    className="w-full border border-zinc-300 dark:border-zinc-600"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Short Art Description ({description.length}/70 characters):
                  </label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your art briefly"
                    className="w-full border border-zinc-300 dark:border-zinc-600"
                    disabled={isSubmitting}
                    maxLength={70}
                  />
                </div>
                <div>
                  <label
                    htmlFor="discordUsername"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Discord Username:
                  </label>
                  <Input
                    id="discordUsername"
                    type="text"
                    value={discordUsername || ""}
                    disabled
                    className="w-full border border-zinc-300 dark:border-zinc-600"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                    disabled={!isFormValid}
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </form>
            )}
            {discordUsername && !hasArtSubmissionRole && (
              <div className="mt-4 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                  Need the right role? Join our server and react to the welcome message!
                </p>
                <Button
                  variant="outline"
                  onClick={() => window.open(SEISMIC_SERVER_INVITE, "_blank")}
                  className="border-zinc-500"
                >
                  Join Seismic Server
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}