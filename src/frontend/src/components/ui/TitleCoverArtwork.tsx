"use client";

import { ReactNode, useEffect, useState } from "react";
import { getGenreStyle } from "@/lib/theme";

interface TitleCoverArtworkProps {
  title: string;
  type: "book" | "magazine" | string;
  genre: string;
  coverImage?: string | null;
  className?: string;
  imageClassName?: string;
  fallbackContentClassName?: string;
  children?: ReactNode;
}

export default function TitleCoverArtwork({
  title,
  type,
  genre,
  coverImage,
  className = "",
  imageClassName = "h-full w-full object-cover",
  fallbackContentClassName = "text-5xl opacity-40",
  children,
}: TitleCoverArtworkProps) {
  const genreStyle = getGenreStyle(genre as never);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [coverImage]);

  const showImage = !!coverImage && !imageFailed;

  return (
    <div
      className={`relative ${showImage ? "bg-[#F4F1EA]" : `bg-gradient-to-br ${genreStyle.gradient}`} ${className}`}
    >
      {showImage ? (
        <img
          src={coverImage ?? undefined}
          alt={`${title} cover`}
          className={`absolute inset-0 ${imageClassName}`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 flex h-full w-full items-center justify-center">
          <span className={fallbackContentClassName}>
            {type === "book" ? "📚" : "📰"}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
