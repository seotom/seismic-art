// src/components/Header.tsx

"use client";

import Link from "next/link";
import Image from "next/image";
// import { ThemeToggle } from "@/components/ThemeToggle"; // Убрано - темная тема по умолчанию
// import { SubmitArtModal } from "@/components/SubmitArtModal"; // Закомментировано - загрузка артов только через админку
import { FAQModal } from "@/components/FAQModal";
import { FeedbackModal } from "@/components/FeedbackModal";
import { DiscordModal } from "@/components/DiscordModal";
import { Button } from "@/components/ui/button";
import { Shield, MessageCircle, HelpCircle, MessageSquare } from "lucide-react";
// import { FilePlus2, LogOut, Unplug  } from "lucide-react"; // Закомментировано - не используется
import { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/SearchBar";

export function Header() {
  // const [isModalOpen, setIsModalOpen] = useState(false); // Закомментировано - не используется
  const [isFAQModalOpen, setIsFAQModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isDiscordModalOpen, setIsDiscordModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [isPending, startTransition] = useTransition();

  // Синхронизируем searchTerm с URL параметрами
  useEffect(() => {
    const search = searchParams.get("search") || "";
    setSearchTerm(search);
  }, [searchParams]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    startTransition(() => {
      const url = new URLSearchParams(window.location.search);
      if (value) url.set("search", encodeURIComponent(value));
      else url.delete("search");
      // Удаляем параметр page, так как больше не используем пагинацию
      url.delete("page");
      router.push(`/?${url.toString()}`);
    });
  };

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
      <header className="py-6 mb-16 border-b border-[#825A6D]/30">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row justify-between items-center gap-4 relative">
          <div className="flex flex-row items-center gap-3 mb-4 lg:mb-0 z-10">
            <div className="relative h-8 w-8 flex-shrink-0 self-center">
              <Image
                src="/seismic-only-logo.svg"
                alt="Seismic"
                width={32}
                height={32}
                className="object-contain h-8 w-8"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-semibold">
                Seismic Art Area
              </span>
              <div className="text-xs italic text-muted-foreground/80">
                &quot;Your place of inspiration&quot;
              </div>
            </div>
          </div>

          {/* Строка поиска для экранов 1024px-1279px - абсолютное позиционирование по центру */}
          <div className="hidden lg:block xl:hidden absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-0" style={{ left: 'calc(50% - 40px)' }}>
            <div className="w-80">
              <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
            </div>
          </div>

          {/* Строка поиска для экранов от 1280px - абсолютное позиционирование по центру */}
          <div className="hidden xl:block absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-0" style={{ left: 'calc(50% - 120px)' }}>
            <div className="w-80">
              <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6 w-full lg:w-auto z-10">
            {/* Строка поиска для мобильных экранов (< 1024px) */}
            <div className="w-full lg:hidden order-1">
              <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
            </div>
            <nav className="w-full lg:w-auto flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-4 lg:gap-6 xl:gap-12 order-2 xl:ml-16">
              <button
                onClick={() => setIsFAQModalOpen(true)}
                className="flex items-center justify-center lg:justify-start gap-3 lg:gap-3 xl:gap-3 text-sm lg:text-sm xl:text-base font-medium hover:text-[#825A6D] transition-colors w-full md:w-auto text-center whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4 flex-shrink-0" />
                FAQ
              </button>
              <button
                onClick={() => setIsFeedbackModalOpen(true)}
                className="flex items-center justify-center lg:justify-start gap-3 lg:gap-3 xl:gap-3 text-sm lg:text-sm xl:text-base font-medium hover:text-[#825A6D] transition-colors w-full md:w-auto text-center whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <span className="hidden xl:inline">Leave Feedback</span>
                <span className="xl:hidden">Feedback</span>
              </button>
              <div className="h-6 w-[2px] bg-[#825A6D]/80 hidden lg:block"></div>
              {/* Кнопка перехода в админку для авторизованных администраторов или Discord Community для обычных пользователей */}
              {isAdmin ? (
                <Link href="/admin" className="w-full lg:w-auto flex justify-center lg:justify-start">
                  <Button
                    variant="default"
                    className="bg-[#825A6D] text-white hover:bg-[#825A6D]/90 w-full lg:w-auto border border-[#825A6D] text-sm lg:text-base px-3 lg:px-4"
                  >
                    <Shield className="w-4 h-4 mr-1.5 lg:mr-2" />
                    <span className="hidden lg:inline">Admin Panel</span>
                    <span className="lg:hidden">Admin Panel</span>
                  </Button>
                </Link>
              ) : (
                <button
                  onClick={() => setIsDiscordModalOpen(true)}
                  className="flex items-center justify-center lg:justify-start gap-3 lg:gap-3 xl:gap-3 text-sm lg:text-sm xl:text-base font-medium hover:text-[#825A6D] transition-colors w-full md:w-auto text-center whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden xl:inline">Discord Community</span>
                  <span className="xl:hidden">Discord</span>
                </button>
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
      <FeedbackModal isOpen={isFeedbackModalOpen} onClose={() => setIsFeedbackModalOpen(false)} />
      <DiscordModal isOpen={isDiscordModalOpen} onClose={() => setIsDiscordModalOpen(false)} />
    </>
  );
}
