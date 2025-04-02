// src/components/LoadingOverlay.tsx

"use client";

import { cn } from "@/lib/utils";

interface LoadingOverlayProps {
  isLoading: boolean;
}

export function LoadingOverlay({ isLoading }: LoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity",
        isLoading ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600 border-solid" />
    </div>
  );
}