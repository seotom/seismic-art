// src/app/admin/login/page.tsx

import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  // Проверяем, авторизован ли пользователь как админ
  const cookieStore = await cookies();
  const discordId = cookieStore.get("discord_id")?.value;

  // Если пользователь уже авторизован как админ, редиректим на админку
  if (discordId && ADMIN_DISCORD_IDS.includes(discordId)) {
    redirect("/admin");
  }

  const params = await searchParams;
  const errorParam = params.error;
  let errorMessage: string | null = null;

  if (errorParam === "not_admin") {
    errorMessage = "Only administrators can access this page.";
  } else if (errorParam === "auth_failed") {
    errorMessage = "Failed to authenticate with Discord.";
  } else if (errorParam === "no_code") {
    errorMessage = "Authentication code missing.";
  }

  const handleLogin = async () => {
    "use server";
    redirect("/api/auth/discord?admin=true"); // Добавляем admin=true
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 dark:bg-zinc-900">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-zinc-800">
        <h1 className="mb-6 text-2xl font-semibold">Admin Login</h1>
        {errorMessage && <p className="mb-4 text-red-600 dark:text-red-400">{errorMessage}</p>}
        <form action={handleLogin}>
        <Button type="submit" variant="outline" className="border-zinc-500 dark:border-zinc-600 w-full">
            Login with Discord
          </Button>
        </form>
      </div>
    </div>
  );
}