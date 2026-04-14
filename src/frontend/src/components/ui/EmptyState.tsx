"use client";

import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  variant?: "default" | "dashed";
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  variant = "dashed",
  className = "",
}: EmptyStateProps) {
  const borderClass = variant === "dashed" ? "border-dashed" : "";

  return (
    <div
      className={`flex flex-col items-center justify-center py-16 text-center bg-white rounded-3xl border border-[#E6E2DA] ${borderClass} ${className}`}
    >
      <div className="w-20 h-20 rounded-full bg-[#DCCFC2]/30 flex items-center justify-center mb-6">
        <Icon className="w-8 h-8 text-[#A89F91]" strokeWidth={1.5} />
      </div>
      <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-[#A89F91] max-w-md mb-6 px-4">{description}</p>
      )}
      {action}
    </div>
  );
}
