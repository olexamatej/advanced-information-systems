"use client";

import { LucideIcon } from "lucide-react";

interface StatsItemProps {
  icon: LucideIcon;
  iconBgColor?: "muted" | "green" | "orange" | "beige";
  label: string;
  value: string | number;
  className?: string;
}

const colorMap = {
  muted: {
    bg: "bg-[#DCCFC2]/50",
    icon: "text-[#6B6258]",
  },
  green: {
    bg: "bg-[#E0E6DC]",
    icon: "text-[#5A6B52]",
  },
  orange: {
    bg: "bg-[#F0E4E2]",
    icon: "text-[#8B6B6B]",
  },
  beige: {
    bg: "bg-[#E0E4E0]",
    icon: "text-[#3D4A3D]",
  },
};

export default function StatsItem({
  icon: Icon,
  iconBgColor = "muted",
  label,
  value,
  className = "",
}: StatsItemProps) {
  const colors = colorMap[iconBgColor];

  return (
    <div className={`flex items-center gap-2.5 text-sm ${className}`}>
      <div className={`w-8 h-8 rounded-full ${colors.bg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${colors.icon}`} strokeWidth={1.5} />
      </div>
      <div>
        <span className="text-[#A89F91] text-xs tracking-wider uppercase block">
          {label}
        </span>
        <span className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] -mt-0.5 block">
          {value}
        </span>
      </div>
    </div>
  );
}
