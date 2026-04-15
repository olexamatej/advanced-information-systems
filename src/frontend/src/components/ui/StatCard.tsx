"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconBgColor?: string;
  textColor?: string;
  href?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBgColor = "bg-[#8C9A84]/10",
  textColor = "text-[#2D3A31]",
  href,
}: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#A89F91] uppercase tracking-wider mb-1">{title}</p>
          <p className={`text-3xl font-[family-name:var(--font-heading)] font-bold ${textColor}`}>{value}</p>
          {subtitle && <p className="text-sm text-[#A89F91] mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl ${iconBgColor} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-[#2D3A31]" strokeWidth={1.5} />
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block bg-white rounded-2xl border border-[#E6E2DA] p-6 hover:shadow-lg transition-all duration-300"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6 hover:shadow-lg transition-all duration-300">
      {content}
    </div>
  );
}
