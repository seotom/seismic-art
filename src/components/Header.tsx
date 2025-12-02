// src/components/Header.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/ThemeToggle";
// import { SubmitArtModal } from "@/components/SubmitArtModal"; // Закомментировано - загрузка артов только через админку
import { FAQModal } from "@/components/FAQModal";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
// import { FilePlus2, LogOut, Unplug  } from "lucide-react"; // Закомментировано - не используется
import { useState, useEffect } from "react";

export function Header() {
  // const [isModalOpen, setIsModalOpen] = useState(false); // Закомментировано - не используется
  const [isFAQModalOpen, setIsFAQModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);
  // Закомментировано - Discord авторизация для пользователей отключена
  // const [discordRoles, setDiscordRoles] = useState<string[]>([]);
  // const [hasArtSubmissionRole, setHasArtSubmissionRole] = useState<boolean>(false);
  // const [showRoleMessage, setShowRoleMessage] = useState<boolean>(false);

  // Проверяем, является ли пользователь админом
  useEffect(() => {
    const checkAdminStatus = async () => {
      const cookieDiscordId = document.cookie
        .split("; ")
        .find((row) => row.startsWith("discord_id="))
        ?.split("=")[1];

      const cookieDiscordUsername = document.cookie
        .split("; ")
        .find((row) => row.startsWith("discord_username="))
        ?.split("=")[1];

      if (cookieDiscordId) {
        setDiscordUsername(cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null);
        // Проверяем через API, является ли пользователь админом
        try {
          const response = await fetch("/api/check-admin", {
            method: "GET",
            credentials: "include",
          });
          if (response.ok) {
            const result = await response.json();
            setIsAdmin(result.isAdmin || false);
          }
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setDiscordUsername(null);
      }
    };

    checkAdminStatus();
  }, []);

  // Закомментировано - проверка авторизации Discord для пользователей
  // useEffect(() => {
  //   const cookieDiscordUsername = document.cookie
  //     .split("; ")
  //     .find((row) => row.startsWith("discord_username="))
  //     ?.split("=")[1];
  //   setDiscordUsername(cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null);

  //   const cookieDiscordRoles = document.cookie
  //     .split("; ")
  //     .find((row) => row.startsWith("discord_roles="))
  //     ?.split("=")[1];
  //   const roles = cookieDiscordRoles ? JSON.parse(decodeURIComponent(cookieDiscordRoles)) : [];
  //   setDiscordRoles(roles);

  //   const cookieHasArtSubmissionRole = document.cookie
  //     .split("; ")
  //     .find((row) => row.startsWith("has_art_submission_role="))
  //     ?.split("=")[1];
  //   setHasArtSubmissionRole(cookieHasArtSubmissionRole === "true");
  // }, []);

  // Закомментировано - логин через Discord для пользователей
  // const handleLoginWithDiscord = () => {
  //   window.location.href = "/api/auth/discord";
  // };

  // Закомментировано - логаут для пользователей
  // const handleLogout = () => {
  //   // Список всех куки, которые нужно удалить
  //   const cookieNames = [
  //     "discord_access_token",
  //     "discord_refresh_token",
  //     "discord_username",
  //     "discord_id",
  //     "discord_role",
  //     "discord_roles",
  //     "has_art_submission_role",
  //     "has_voting_role",
  //   ];

  //   const pastDate = "expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   const paths = ["/", "/admin", "/submit-art"];

  //   // Удаляем все куки с учётом разных путей
  //   cookieNames.forEach((name) => {
  //     paths.forEach((path) => {
  //       document.cookie = `${name}=; path=${path}; ${pastDate}; secure; SameSite=Strict`;
  //     });
  //     document.cookie = `${name}=; ${pastDate}; secure; SameSite=Strict`;
  //   });

  //   // Сбрасываем состояние
  //   document.cookie = "discord_username=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   document.cookie = "discord_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   document.cookie = "discord_roles=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   document.cookie = "has_art_submission_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  //   setDiscordUsername(null);
  //   setDiscordRoles([]);
  //   setHasArtSubmissionRole(false);
  //   setShowRoleMessage(false);

  //   // Перезагружаем страницу
  //   window.location.reload();
  // };

  // Закомментировано - загрузка артов для пользователей
  // const handleSubmitArtClick = () => {
  //   if (!hasArtSubmissionRole) {
  //     setShowRoleMessage(true);
  //     setTimeout(() => setShowRoleMessage(false), 5000);
  //   } else {
  //     setIsModalOpen(true);
  //   }
  // };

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
            <nav className="w-full md:w-auto flex flex-col md:flex-row items-center gap-6">
              {/* Закомментировано - Legends и Leaderboard скрыты */}
              {/* <Link href="/legends" className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center">
                Legends
              </Link>
              <Link href="/leaderboard" className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center">
                Leaderboard
              </Link> */}
              <button
                onClick={() => setIsFAQModalOpen(true)}
                className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center"
              >
                FAQ
              </button>
              {/* Кнопка перехода в админку для авторизованных администраторов */}
              {isAdmin && (
                <Link href="/admin">
                  <Button
                    variant="outline"
                    className="bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 hover:border-indigo-700 w-full md:w-auto"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Panel
                  </Button>
                </Link>
              )}
              {/* Закомментировано - Discord авторизация и загрузка артов для пользователей */}
              {/* {discordUsername ? (
                <div className="flex flex-col md:flex-row items-center gap-2 w-full">
                  <Button
                    variant="default"
                    className="bg-teal-600 px-5 text-white hover:bg-teal-700 dark:bg-grtealeen-700 dark:hover:bg-teal-800 shadow-md w-full md:w-auto"
                    onClick={handleSubmitArtClick}
                  >
                    <FilePlus2 className="w-4 h-4" />
                    Submit Art
                  </Button>
                  <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                    <Button
                      variant="outline"
                      className="bg-red-800 text-white border-red-800 hover:bg-red-900 hover:border-red-900 w-full md:w-auto text-center md:ps-4"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4" />
                      Logout {discordUsername && `(${discordUsername})`}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  onClick={handleLoginWithDiscord}
                  className="text-sm font-normal hover:bg-zinc-700 dark:border-stone-700 w-full md:w-auto"
                >
                  <Unplug  className="w-4 h-4" /> 
                  Login with Discord
                </Button>
              )} */}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Закомментировано - сообщение о роли */}
      {/* {showRoleMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded shadow-md z-50">
          Only members with at least Magnitude 1.0 role can submit art.
        </div>
      )} */}

      {/* Закомментировано - модальное окно загрузки артов */}
      {/* <SubmitArtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} /> */}
      <FAQModal isOpen={isFAQModalOpen} onClose={() => setIsFAQModalOpen(false)} />
    </>
  );
}
