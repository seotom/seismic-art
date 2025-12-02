// src/app/admin/AdminPageClient.tsx
// Клиентский компонент для кнопки загрузки артов в админ-панели

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FilePlus2 } from "lucide-react";
import { AdminSubmitArtModal } from "@/components/AdminSubmitArtModal";
import { useRouter } from "next/navigation";

export default function AdminPageClient() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <>
      <div className="flex justify-center mb-6">
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 shadow-md"
        >
          <FilePlus2 className="w-4 h-4 mr-2" />
          Upload New Artwork
        </Button>
      </div>
      <AdminSubmitArtModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

