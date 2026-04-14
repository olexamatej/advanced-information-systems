"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}

const sizeClasses = {
  sm: "w-3.5 h-3.5",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export default function StarRating({
  rating,
  max = 5,
  size = "md",
  showValue = false,
}: StarRatingProps) {
  const fullStars = Math.floor(rating);
  const hasPartial = rating % 1 >= 0.5;
  const emptyStars = max - fullStars - (hasPartial ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            className={`${sizeClasses[size]} fill-[#C27B66] text-[#C27B66]`}
            strokeWidth={1.5}
          />
        ))}

        {/* Partial star (optional - currently showing as full or empty) */}
        {hasPartial && (
          <Star
            key="partial"
            className={`${sizeClasses[size]} fill-[#C27B66]/50 text-[#C27B66]`}
            strokeWidth={1.5}
          />
        )}

        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            className={`${sizeClasses[size]} text-[#DCCFC2]`}
            strokeWidth={1.5}
          />
        ))}
      </div>

      {showValue && (
        <span className="ml-2 text-sm font-medium text-[#2D3A31]">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
