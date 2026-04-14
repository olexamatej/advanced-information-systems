"use client";

import { getGenreGradient } from "@/lib/theme";
import { Genre } from "@/lib/mockData";

interface TitleThumbnailProps {
  genre: Genre;
  type: "book" | "magazine";
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { container: "w-20 h-28", emoji: "text-3xl" },
  md: { container: "w-24 sm:w-32 h-32 sm:h-40", emoji: "text-4xl" },
  lg: { container: "w-full aspect-[3/4]", emoji: "text-7xl lg:text-8xl" },
};

export default function TitleThumbnail({
  genre,
  type,
  size = "md",
  showEmoji = true,
  className = "",
}: TitleThumbnailProps) {
  const gradient = getGenreGradient(genre);
  const sizeClasses = sizeMap[size];
  const emoji = type === "book" ? "📚" : "📰";

  return (
    <div
      className={`${sizeClasses.container} bg-gradient-to-br ${gradient} flex items-center justify-center ${className}`}
    >
      {showEmoji && (
        <span className={`${sizeClasses.emoji} opacity-50`}>{emoji}</span>
      )}
    </div>
  );
}
