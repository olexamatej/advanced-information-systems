"use client";

import StarRating from "./StarRating";

interface Review {
  id: string | number;
  userName: string;
  userSurname: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewCardProps {
  review: Review;
  variant?: "full" | "compact";
}

export default function ReviewCard({ review, variant = "full" }: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Get initials from name
  const initials = `${review.userName.charAt(0)}${review.userSurname.charAt(0)}`;

  if (variant === "compact") {
    return (
      <div className="bg-white rounded-2xl p-4 border border-[#E6E2DA] shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#DCCFC2] flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-[#6B6258]">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="font-medium text-[#2D3A31] text-sm truncate">
                {review.userName} {review.userSurname.charAt(0)}.
              </h4>
              <span className="text-xs text-[#A89F91]">{formatDate(review.createdAt)}</span>
            </div>
            <StarRating rating={review.rating} size="sm" />
            <p className="text-sm text-[#2D3A31] mt-2 line-clamp-2">{review.comment}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 lg:p-8 border border-[#E6E2DA] shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-[#DCCFC2] flex items-center justify-center flex-shrink-0">
          <span className="text-base lg:text-lg font-medium text-[#6B6258]">{initials}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <div>
              <h4 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">
                {review.userName} {review.userSurname}
              </h4>
              <span className="text-xs text-[#A89F91] tracking-wide">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <StarRating rating={review.rating} size="md" showValue />
          </div>

          {/* Comment */}
          <p className="text-[#2D3A31] leading-relaxed">{review.comment}</p>
        </div>
      </div>
    </div>
  );
}
