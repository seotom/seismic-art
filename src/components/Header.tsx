// src/components/Header.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SubmitArtModal } from "@/components/SubmitArtModal";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);

  // Проверяем авторизацию при монтировании
  useEffect(() => {
    const cookieDiscordUsername = document.cookie
      .split("; ")
      .find((row) => row.startsWith("discord_username="))
      ?.split("=")[1];
    setDiscordUsername(cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null);
  }, []);

  const handleLoginWithDiscord = () => {
    window.location.href = "/api/auth/discord";
  };

  const handleLogout = () => {
    document.cookie = "discord_username=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setDiscordUsername(null);
  };

  return (
    <>
      <header className="py-6 mb-6">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <Link href="/" className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="relative w-8 h-8">
              <Image
                src="/favicon.svg"
                alt="Seismic Art Hub"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <span className="text-xl font-semibold">Seismic Art Area</span>
          </Link>

          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <nav className="w-full md:w-auto">
              {discordUsername ? (
                <div className="flex flex-col md:flex-row items-center gap-2 w-full">
                  <Button
                    variant="default"
                    className="bg-stone-700 px-5 text-white hover:bg-zinc-800 dark:bg-stone-700 dark:hover:bg-stone-800 shadow-md w-full md:w-auto"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Submit Art
                  </Button>
                  <button
                    className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center md:ps-4"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  onClick={handleLoginWithDiscord}
                  className="text-sm font-normal hover:bg-zinc-700 dark:border-stone-700 w-full md:w-auto"
                >
                  Login with Discord
                </Button>
              )}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <SubmitArtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}