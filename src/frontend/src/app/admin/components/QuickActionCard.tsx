"use client";

import Link from "next/link";
import { LucideIcon, ArrowRight } from "lucide-react";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color?: string;
}

export function QuickActionCard({ title, description, icon: Icon, href, color = "bg-[#8C9A84]" }: QuickActionCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 p-4 bg-white rounded-2xl border border-[#E6E2DA] hover:shadow-lg transition-all duration-300"
    >
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
        <Icon className="w-6 h-6 text-white" strokeWidth={1.5} />
      </div>
      <div className="flex-1">
        <h3 className="font-medium text-[#2D3A31]">{title}</h3>
        <p className="text-sm text-[#A89F91]">{description}</p>
      </div>
      <ArrowRight className="w-5 h-5 text-[#A89F91] group-hover:text-[#8C9A84] group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
    </Link>
  );
}
