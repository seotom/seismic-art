// src/components/SearchBar.tsx

"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function SearchBar({ searchTerm, onSearchChange }: SearchBarProps) {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10">
        <Search className="h-4 w-4 text-muted-foreground" />
      </div>
      <Input
        type="text"
        placeholder="Search arts by title or author..."
        className="pl-10 pr-4 py-2 w-full bg-card border-2 border-[#825A6D]/40 rounded-xl focus:border-[#825A6D] focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:outline-none transition-all duration-200 text-sm placeholder:text-muted-foreground/60"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}