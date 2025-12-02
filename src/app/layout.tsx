// src/app/layout.ts

import "@/styles/globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
// import { ThemeProvider } from "@/components/ThemeProvider"; // Убрано - темная тема по умолчанию

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Seismic Art Area - Your place of inspiration",
  description: "Area for Seismic arts and illustrations",
  icons: {
    icon: "/seismic-only-logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
