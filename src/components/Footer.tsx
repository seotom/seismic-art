// src/components/Footer.tsx

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { SubmitArtModal } from "@/components/SubmitArtModal";
import { Globe, Twitter, MessageCircle } from "lucide-react";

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
      <footer className="py-12 mt-16 border-t border-[#825A6D]/30 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Seismic Art Area</h3>
              <p className="text-base text-muted-foreground">
                Welcome to the Hall of Fame for dedicated arts by Seismic community members. Art Area was created to showcase the incredible talents of Seismic artworkers.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Official Links</h3>
              <div className="flex flex-col gap-2">
                <Link
                  href="https://seismic.systems/"
                  target="_blank"
                  className="flex items-center gap-3 text-base text-muted-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                >
                  <Globe className="w-4 h-4" />
                  Seismic Official Website
                </Link>
                <Link
                  href="https://x.com/seismic"
                  target="_blank"
                  className="flex items-center gap-3 text-base text-muted-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                >
                  <Twitter className="w-4 h-4" />
                  Seismic X (Twitter)
                </Link>
                <Link
                  href="https://discord.gg/seismic"
                  target="_blank"
                  className="flex items-center gap-3 text-base text-muted-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Seismic Discord
                </Link>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">What about submissions?</h3>
              <p className="text-base text-muted-foreground">
                Artworks are curated and moderated by the Art Hub administrators. All submissions go through a review process before being featured in the gallery.
              </p>
            </div>
          </div>
          <div className="pt-12 border-t border-[#825A6D]/20 text-center">
            <p className="text-base text-muted-foreground">
              © {new Date().getFullYear()} Seismic Art Area. Crafted with ❤️ by <Link href="https://x.com/ElijahCrypted" target="_blank" className="text-muted-foreground hover:text-[#825A6D] transition-colors underline decoration-dotted underline-offset-2">@ElijahCrypted</Link>
            </p>
          </div>
        </div>
      </footer>

      {/* Информационное сообщение */}
      {showRoleMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded shadow-md z-50">
          Only members with at least Magnitude 1.0 role can submit art.
        </div>
      )}

      <SubmitArtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}