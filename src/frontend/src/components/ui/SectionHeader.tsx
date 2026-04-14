"use client";

import { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  icon: LucideIcon;
  iconColor?: "green" | "orange" | "muted";
  action?: React.ReactNode;
  className?: string;
}

const colorMap = {
  green: {
    bg: "bg-[#8C9A84]/10",
    icon: "text-[#8C9A84]",
  },
  orange: {
    bg: "bg-[#C27B66]/10",
    icon: "text-[#C27B66]",
  },
  muted: {
    bg: "bg-[#DCCFC2]/30",
    icon: "text-[#A89F91]",
  },
};

export default function SectionHeader({
  title,
  icon: Icon,
  iconColor = "green",
  action,
  className = "",
}: SectionHeaderProps) {
  const colors = colorMap[iconColor];

  return (
    <div className={`flex items-center justify-between mb-6 ${className}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${colors.icon}`} strokeWidth={1.5} />
        </div>
        <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
