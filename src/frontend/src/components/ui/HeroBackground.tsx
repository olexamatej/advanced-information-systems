"use client";

import { svgPatterns } from "@/lib/theme";

interface HeroBackgroundProps {
  showPattern?: boolean;
  pattern?: "cross" | "none";
  className?: string;
}

export default function HeroBackground({
  showPattern = false,
  pattern = "cross",
  className = "",
}: HeroBackgroundProps) {
  return (
    <>
      {/* Gradient Orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#8C9A84]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C27B66]/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

      {/* Pattern Overlay */}
      {showPattern && pattern === "cross" && (
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: svgPatterns.cross,
          }}
        />
      )}
    </>
  );
}
