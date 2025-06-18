// src/app/admin/ClientLogoutForm.tsx

"use client";

import { Button } from "@/components/ui/button";
import { LogOut, Trash2, ToggleRight, ToggleLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function ClientLogoutForm() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [votingEnabled, setVotingEnabled] = useState<boolean | null>(null); // Начальное значение null
  const [discordUsername, setDiscordUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Новый флаг загрузки

  useEffect(() => {
    const fetchInitialData = async () => {
      const cookieDiscordUsername = document.cookie
        .split("; ")
        .find((row) => row.startsWith("discord_username="))
        ?.split("=")[1];
      setDiscordUsername(cookieDiscordUsername ? decodeURIComponent(cookieDiscordUsername) : null);
      await fetchVotingStatus();
      setIsLoading(false); // Завершение загрузки
    };
    fetchInitialData();
  }, []);

  const fetchVotingStatus = async () => {
    try {
      const response = await fetch("/api/check-voting");
      const result = await response.json();
      if (response.ok) {
        setVotingEnabled(result.votingEnabled);
      } else {
        console.error("Failed to fetch voting status:", result.error);
        setVotingEnabled(false);
      }
    } catch (error) {
      console.error("Error fetching voting status:", error);
      setVotingEnabled(false);
    }
  };

  const handleLogoutClick = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      router.push("/admin/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  const handleClearLeaderboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm("Are you sure you want to clear the leaderboard? This will remove all votes.")) return;
    setIsClearing(true);
    try {
      const response = await fetch("/api/clear-leaderboard", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to clear leaderboard");
      setIsClearing(false);
      router.refresh();
    } catch (error) {
      console.error("Error clearing leaderboard:", error);
      alert(error instanceof Error ? error.message : "Failed to clear leaderboard");
      setIsClearing(false);
    }
  };

  const handleToggleVoting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm(`Are you sure you want to ${votingEnabled ? "disable" : "enable"} voting?`)) return;
    setIsToggling(true);
    try {
      const response = await fetch("/api/toggle-voting", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to toggle voting");
      setVotingEnabled(result.votingEnabled);
      router.refresh();
    } catch (error) {
      console.error("Error toggling voting:", error);
      alert(error instanceof Error ? error.message : "Failed to toggle voting");
    } finally {
      setIsToggling(false);
    }
  };

  // Показываем заглушку во время загрузки
  if (isLoading) {
    return (
      <nav className="w-full md:w-auto flex flex-col md:flex-row items-center gap-6">
        <div className="animate-pulse w-full md:w-auto h-10 bg-zinc-300 dark:bg-zinc-700 rounded" />
        <div className="flex flex-col md:flex-row items-center gap-2 w-full">
          <div className="animate-pulse w-full md:w-auto h-10 bg-zinc-300 dark:bg-zinc-700 rounded" />
          <div className="animate-pulse w-full md:w-auto h-10 bg-zinc-300 dark:bg-zinc-700 rounded" />
          <div className="animate-pulse w-full md:w-auto h-10 bg-zinc-300 dark:bg-zinc-700 rounded" />
        </div>
      </nav>
    );
  }

  if (votingEnabled === null) return null;

  return (
    <nav className="w-full md:w-auto flex flex-col md:flex-row items-center gap-6">
      <Link href="/legends" className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center">
        Legends
      </Link>
      <Link href="/leaderboard" className="text-sm font-medium underline decoration-dotted hover:decoration-solid w-full md:w-auto text-center">
        Leaderboard
      </Link>
      <div className="flex flex-col md:flex-row items-center gap-2 w-full">
        <Button
          variant="outline"
          type="submit"
          className={`bg-amber-700 text-white border-amber-700 hover:bg-amber-800 hover:border-amber-800 w-full md:w-auto text-center md:ps-4 ${isClearing ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={isClearing}
          onClick={handleClearLeaderboard}
        >
          <Trash2 className="w-4 h-4" />
          {isClearing ? "Clearing..." : "Clear Leaderboard"}
        </Button>
        <Button
          variant="outline"
          type="submit"
          className={`bg-blue-700 text-white border-blue-700 hover:bg-blue-800 hover:border-blue-800 w-full md:w-auto text-center md:ps-4 ${isToggling ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={isToggling}
          onClick={handleToggleVoting}
        >
          {votingEnabled ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
          {isToggling ? "Toggling..." : votingEnabled ? "Disable Voting" : "Enable Voting"}
        </Button>
        <Button
          variant="outline"
          type="submit"
          className={`bg-red-800 text-white border-red-800 hover:bg-red-900 hover:border-red-900 w-full md:w-auto text-center md:ps-4 ${isLoggingOut ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={isLoggingOut}
          onClick={handleLogoutClick}
        >
          <LogOut className="w-4 h-4" />
          {isLoggingOut ? "Logging out..." : discordUsername ? `Logout (${discordUsername})` : "Logout"}
        </Button>
      </div>
    </nav>
  );
}