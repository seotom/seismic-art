// src/components/AdminSearch.tsx

"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useTransition } from "react";
import { SearchBar } from "./SearchBar";
import { LoadingOverlay } from "./LoadingOverlay";
import { cn } from "@/lib/utils";

interface AdminSearchProps {
  initialSearchTerm: string;
  statusCounts: { all: number; approved: number; hidden: number; pending: number; legends: number };
}

const filterOptions = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "hidden", label: "Hidden" },
  { value: "pending", label: "Pending" },
  // Закомментировано - фильтр Legends скрыт
  // { value: "legends", label: "Legends" },
];

export function AdminSearch({ initialSearchTerm, statusCounts }: AdminSearchProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [selectedFilter, setSelectedFilter] = useState<string>(() => {
    return typeof window !== "undefined" ? localStorage.getItem("adminFilter") || "all" : "all";
  });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSearchTerm(initialSearchTerm);
    const urlParams = new URLSearchParams(window.location.search);
    const filterFromUrl = urlParams.get("filter");
    if (filterFromUrl && filterOptions.some((opt) => opt.value === filterFromUrl)) {
      setSelectedFilter(filterFromUrl);
      localStorage.setItem("adminFilter", filterFromUrl);
    }
  }, [initialSearchTerm]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    startTransition(() => {
      const url = new URLSearchParams();
      if (value) url.set("search", value);
      if (selectedFilter !== "all") url.set("filter", selectedFilter);
      // Удаляем параметр page, так как больше не используем пагинацию
      url.delete("page");
      router.push(`/admin?${url.toString()}`);
    });
  };

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    localStorage.setItem("adminFilter", filter);
    startTransition(() => {
      const url = new URLSearchParams();
      if (searchTerm) url.set("search", searchTerm);
      if (filter !== "all") url.set("filter", filter);
      // Удаляем параметр page, так как больше не используем пагинацию
      url.delete("page");
      router.push(`/admin?${url.toString()}`);
    });
  };

  return (
    <>
      <LoadingOverlay isLoading={isPending} />
      <div className="max-w-md mx-auto mb-8">
        <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
        <div className="flex flex-col md:flex-row gap-2 mt-4 justify-center">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleFilterChange(option.value)}
              className={cn(
                "px-4 py-2 rounded-md text-sm font-medium flex items-center justify-between md:justify-center gap-2 w-full md:w-auto",
                selectedFilter === option.value
                  ? "bg-indigo-600 text-white"
                  : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600",
                isPending && "opacity-50 cursor-not-allowed"
              )}
              disabled={isPending}
            >
              <span>{option.label}</span>
              <span
                className={cn(
                  "h-5 w-5 flex items-center justify-center rounded-full text-xs",
                  selectedFilter === option.value
                    ? "bg-white text-indigo-600"
                    : "bg-zinc-300 text-zinc-700 dark:bg-zinc-600 dark:text-zinc-300"
                )}
              >
                {statusCounts[option.value as keyof typeof statusCounts]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
