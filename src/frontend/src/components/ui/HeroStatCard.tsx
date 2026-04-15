"use client";

import { LucideIcon } from "lucide-react";

interface HeroStatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  color?: "green" | "orange" | "beige" | "red";
  variant?: "default" | "accent";
}

const colorMap = {
  green: { bg: "bg-[#8C9A84]/20", text: "text-[#8C9A84]" },
  orange: { bg: "bg-[#C27B66]/20", text: "text-[#C27B66]" },
  beige: { bg: "bg-[#DCCFC2]/20", text: "text-[#DCCFC2]" },
  red: { bg: "bg-[#C27B66]/20", text: "text-[#C27B66]" },
};

export function HeroStatCard({
  icon: Icon,
  value,
  label,
  color = "green",
  variant = "default",
}: HeroStatCardProps) {
  const colors = colorMap[color];

  if (variant === "accent") {
    return (
      <div className="px-6 py-4 bg-[#C27B66]/10 backdrop-blur-sm border border-[#C27B66]/30 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${colors.text}`} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#C27B66]">
              {value}
            </p>
            <p className="text-xs text-[#C27B66]/70 tracking-wider uppercase">
              {label}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${colors.text}`} strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-2xl font-[family-name:var(--font-heading)] font-bold text-white">
            {value}
          </p>
          <p className="text-xs text-white/50 tracking-wider uppercase">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
