// src/components/Layout.tsx

import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackgroundPattern } from "@/components/BackgroundPattern";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen relative">
      <BackgroundPattern />
      <div className="relative z-10">
        <Suspense fallback={<div className="h-24" />}>
          <Header />
        </Suspense>
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
