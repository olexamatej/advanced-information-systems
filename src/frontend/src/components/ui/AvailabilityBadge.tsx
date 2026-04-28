"use client";

import { CheckCircle, XCircle } from "lucide-react";

interface AvailabilityBadgeProps {
  isAvailable: boolean;
  availableCount?: number;
  totalCount?: number;
  variant?: "default" | "glass";
  className?: string;
}

export default function AvailabilityBadge({
  isAvailable,
  availableCount,
  totalCount,
  variant = "default",
  className = "",
}: AvailabilityBadgeProps) {
  const Icon = isAvailable ? CheckCircle : XCircle;
  const label = isAvailable
    ? availableCount !== undefined
      ? `${availableCount} Available`
      : "Available"
    : "Unavailable";

  if (variant === "glass") {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-md border ${
          isAvailable
            ? "bg-emerald-500/20 text-emerald-50 border-emerald-400/30"
            : "bg-amber-500/20 text-amber-50 border-amber-400/30"
        } ${className}`}
      >
        <Icon className="w-3 h-3" strokeWidth={1.5} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
        isAvailable
          ? "bg-[#E0E4E0] text-[#3D4A3D]"
          : "bg-[#F2E6DE] text-[#8B5A4A]"
      } ${className}`}
    >
      <Icon className="w-3 h-3" strokeWidth={1.5} />
      {label}
      {totalCount !== undefined && (
        <span className="text-[#A89F91]">/{totalCount}</span>
      )}
    </span>
  );
}
