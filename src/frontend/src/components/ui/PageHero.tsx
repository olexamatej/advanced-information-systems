"use client";

import Link from "next/link";
import { ArrowLeft, LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import HeroBackground from "./HeroBackground";

interface PageHeroProps {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  badge?: {
    icon: LucideIcon;
    text: string;
    variant?: "default" | "admin";
  };
  stats?: ReactNode;
  children?: ReactNode;
}

export function PageHero({
  title,
  description,
  backHref,
  backLabel = "Back",
  badge,
  stats,
  children,
}: PageHeroProps) {
  return (
    <div className="relative overflow-hidden bg-[#2D3A31]">
      <HeroBackground />

      <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            {backHref && (
              <div className="flex items-center gap-2 mb-2">
                <Link
                  href={backHref}
                  className="text-[#8C9A84] hover:text-white transition-colors flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                  <span className="text-sm">{backLabel}</span>
                </Link>
              </div>
            )}

            {badge && (
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4 ${
                  badge.variant === "admin"
                    ? "bg-[#C27B66]/20 border border-[#C27B66]/30 text-[#C27B66]"
                    : "bg-[#8C9A84]/20 border border-[#8C9A84]/30 text-[#8C9A84]"
                }`}
              >
                <badge.icon className="w-4 h-4" strokeWidth={1.5} />
                <span>{badge.text}</span>
              </div>
            )}

            <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl text-white mb-2">
              {title}
            </h1>
            {description && <p className="text-white/50">{description}</p>}
            {children}
          </div>

          {stats && <div className="flex flex-wrap gap-4">{stats}</div>}
        </div>
      </div>
    </div>
  );
}
