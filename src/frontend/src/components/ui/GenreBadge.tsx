"use client";

import { Genre } from "@/lib/mockData";
import { getGenreStyle } from "@/lib/theme";

interface GenreBadgeProps {
  genre: Genre;
  className?: string;
}

export default function GenreBadge({ genre, className = "" }: GenreBadgeProps) {
  const style = getGenreStyle(genre);

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      {genre}
    </span>
  );
}
