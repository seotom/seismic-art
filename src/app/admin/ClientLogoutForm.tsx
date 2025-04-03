// src/app/admin/ClientLogoutForm.tsx

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClientLogoutForm() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogoutClick = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingOut(true);
    try {
      // Вызываем серверный эндпоинт для очистки cookies
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      router.push("/admin/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <form onSubmit={handleLogoutClick}>
      <button
        type="submit"
        className={`px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 ${
          isLoggingOut ? "opacity-50 cursor-not-allowed" : ""
        }`}
        disabled={isLoggingOut}
      >
        {isLoggingOut ? "Logging out..." : "Logout"}
      </button>
    </form>
  );
}