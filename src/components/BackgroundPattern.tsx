// src/components/BackgroundPattern.tsx

"use client";

interface BackgroundPatternProps {
  opacity?: number;
}

export function BackgroundPattern({ opacity = 0.3 }: BackgroundPatternProps) {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        backgroundImage: "url('/bg-pattern.svg')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "contain",
        backgroundPosition: "right center",
        backgroundAttachment: "fixed",
        opacity: opacity,
      }}
    />
  );
}

