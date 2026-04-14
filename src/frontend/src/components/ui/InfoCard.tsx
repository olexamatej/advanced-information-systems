"use client";

import { LucideIcon } from "lucide-react";

interface InfoCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  className?: string;
}

export default function InfoCard({
  icon: Icon,
  label,
  value,
  className = "",
}: InfoCardProps) {
  return (
    <div
      className={`bg-white rounded-2xl p-5 border border-[#E6E2DA] shadow-sm ${className}`}
    >
      <div className="flex items-center gap-2 text-[#A89F91] mb-2">
        <Icon className="w-4 h-4" strokeWidth={1.5} />
        <span className="text-xs tracking-wider uppercase">{label}</span>
      </div>
      <p className="font-medium text-[#2D3A31]">{value}</p>
    </div>
  );
}
