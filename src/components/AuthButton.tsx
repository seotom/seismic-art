// src/components/AuthButton.tsx

"use client";

import { Button } from "@/components/ui/button";

interface AuthButtonProps {
  onLoginClick: () => void;
  discordUsername: string | null;
  setDiscordUsername: (username: string | null) => void;
}

export function AuthButton({ onLoginClick, discordUsername, setDiscordUsername }: AuthButtonProps) {
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setDiscordUsername(null);
    window.location.href = "/"; // Редирект на главную
  };

  return (
    <div className="flex gap-2">
      {discordUsername ? (
        <Button variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      ) : (
        <Button variant="outline" className="border-zinc-500 dark:border-zinc-600" onClick={onLoginClick}>
          Login with Discord for Submit Art
        </Button>
      )}
    </div>
  );
}