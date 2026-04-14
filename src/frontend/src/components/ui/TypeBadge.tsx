"use client";

import { BookOpen, Newspaper } from "lucide-react";

interface TypeBadgeProps {
  type: "book" | "magazine";
  variant?: "default" | "glass";
  className?: string;
}

export default function TypeBadge({
  type,
  variant = "default",
  className = "",
}: TypeBadgeProps) {
  const isBook = type === "book";
  const Icon = isBook ? BookOpen : Newspaper;
  const label = isBook ? "Book" : "Periodical";

  if (variant === "glass") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md bg-white/20 text-white border border-white/30 ${className}`}
      >
        <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
        isBook
          ? "bg-[#E8E0E8] text-[#6B5B6E]"
          : "bg-[#F0E4E2] text-[#8B6B6B]"
      } ${className}`}
    >
      <Icon className="w-3 h-3" strokeWidth={1.5} />
      {label}
    </span>
  );
}
