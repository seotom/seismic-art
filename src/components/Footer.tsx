// src/components/Footer.tsx

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { SubmitArtModal } from "@/components/SubmitArtModal";

export function Footer() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasArtSubmissionRole, setHasArtSubmissionRole] = useState<boolean>(false);
  const [showRoleMessage, setShowRoleMessage] = useState<boolean>(false);

  // Проверяем наличие роли Magnitude 4.0 или Admin при монтировании
  useEffect(() => {
    const cookieHasArtSubmissionRole = document.cookie
      .split("; ")
      .find((row) => row.startsWith("has_art_submission_role="))
      ?.split("=")[1];
    setHasArtSubmissionRole(cookieHasArtSubmissionRole === "true");
  }, []);

  const handleSubmitArtClick = () => {
    if (!hasArtSubmissionRole) {
      setShowRoleMessage(true);
      setTimeout(() => setShowRoleMessage(false), 5000); // Скрываем сообщение через 3 секунды
    } else {
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <footer className="py-8 mt-12 border-t border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              © {new Date().getFullYear()} Seismic Art Area. Crafted with love ❤️
            </div>

            <div className="flex items-center space-x-6">
              <button
                onClick={handleSubmitArtClick}
                className="text-sm text-zinc-500 dark:text-zinc-400 hover:underline"
              >
                Submit Art
              </button>
              <Link
                href="https://seismic.systems/"
                target="_blank"
                className="text-sm text-zinc-500 dark:text-zinc-400 hover:underline"
              >
                Seismic.systems
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Информационное сообщение */}
      {showRoleMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded shadow-md z-50">
          Only members with at least Magnitude 3.0 role can submit art.
        </div>
      )}

      <SubmitArtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}