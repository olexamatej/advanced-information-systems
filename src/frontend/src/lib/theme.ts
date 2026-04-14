// Theme Configuration - Botanical Design System
// Centralized design tokens for consistent styling across the application

import { Genre } from "./mockData";

// Color Palette
export const colors = {
  // Primary
  primary: "#2D3A31",
  secondary: "#8C9A84",
  accent: "#C27B66",

  // Neutrals
  background: "#F9F8F4",
  foreground: "#2D3A31",
  border: "#E6E2DA",
  muted: "#A89F91",
  secondaryBg: "#DCCFC2",

  // Status
  available: "#8C9A84",
  unavailable: "#C27B66",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
} as const;

// Genre Style Configuration
export interface GenreStyle {
  bg: string;
  text: string;
  border: string;
  gradient: string;
  lightBg: string;
}

export const genreStyles: Record<Genre, GenreStyle> = {
  [Genre.FICTION]: {
    bg: "bg-[#E8E0E8]",
    text: "text-[#6B5B6E]",
    border: "border-[#D4C8D4]",
    gradient: "from-[#9B8AA5] to-[#7A6A7D]",
    lightBg: "bg-[#9B8AA5]/10",
  },
  [Genre.SCIENCE_FICTION]: {
    bg: "bg-[#E0E6DC]",
    text: "text-[#5A6B52]",
    border: "border-[#C8D4C0]",
    gradient: "from-[#8C9A84] to-[#6B7A62]",
    lightBg: "bg-[#8C9A84]/10",
  },
  [Genre.MYSTERY]: {
    bg: "bg-[#E5E4E2]",
    text: "text-[#3D3D3B]",
    border: "border-[#D0CFCB]",
    gradient: "from-[#4A4A48] to-[#2D2D2B]",
    lightBg: "bg-[#4A4A48]/10",
  },
  [Genre.ROMANCE]: {
    bg: "bg-[#F0E4E2]",
    text: "text-[#8B6B6B]",
    border: "border-[#E0D0CC]",
    gradient: "from-[#C9A9A6] to-[#A98986]",
    lightBg: "bg-[#C9A9A6]/10",
  },
  [Genre.HISTORY]: {
    bg: "bg-[#F2E6DE]",
    text: "text-[#8B5A4A]",
    border: "border-[#E6D0C4]",
    gradient: "from-[#C27B66] to-[#A05A45]",
    lightBg: "bg-[#C27B66]/10",
  },
  [Genre.TECHNOLOGY]: {
    bg: "bg-[#E0E4E0]",
    text: "text-[#3D4A3D]",
    border: "border-[#C8D0C8]",
    gradient: "from-[#2D3A31] to-[#1A251E]",
    lightBg: "bg-[#2D3A31]/10",
  },
  [Genre.BIOGRAPHY]: {
    bg: "bg-[#EBE8E2]",
    text: "text-[#6B6258]",
    border: "border-[#D8D0C8]",
    gradient: "from-[#A89F91] to-[#8A8173]",
    lightBg: "bg-[#A89F91]/10",
  },
};

// Helper to get genre style with fallback
export function getGenreStyle(genre: Genre): GenreStyle {
  return genreStyles[genre] || genreStyles[Genre.FICTION];
}

// Helper to get just the gradient for simplified use cases
export function getGenreGradient(genre: Genre): string {
  return genreStyles[genre]?.gradient || genreStyles[Genre.FICTION].gradient;
}

// Font families (CSS variable references)
export const fonts = {
  heading: "font-[family-name:var(--font-heading)]",
  body: "font-[family-name:var(--font-body)]",
} as const;

// Common component class combinations
export const commonClasses = {
  // Cards
  card: "bg-white rounded-3xl border border-[#E6E2DA] shadow-sm",
  cardHover: "hover:shadow-lg hover:-translate-y-1 transition-all duration-500",

  // Buttons
  buttonPrimary:
    "px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300",
  buttonSecondary:
    "px-6 py-3 border border-[#E6E2DA] text-[#2D3A31] rounded-full text-sm font-medium hover:bg-[#F9F8F4] transition-all duration-300",

  // Inputs
  input:
    "px-4 py-2.5 rounded-full border border-[#E6E2DA] bg-white text-sm text-[#2D3A31] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300",

  // Badges
  badge:
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium",
  badgeGlass:
    "backdrop-blur-md bg-white/20 text-white border border-white/30",

  // Stats
  statIcon:
    "w-10 h-10 rounded-full flex items-center justify-center",
  statValue: "font-[family-name:var(--font-heading)] text-2xl font-bold",
  statLabel: "text-xs text-[#A89F91] tracking-wider uppercase",

  // Section headers
  sectionHeader:
    "flex items-center gap-3 mb-6",
  sectionIcon:
    "w-10 h-10 rounded-full flex items-center justify-center",
  sectionTitle:
    "font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]",
} as const;

// Hero background patterns
export const svgPatterns = {
  paperGrain: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,

  dots: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='%23ffffff'/%3E%3C/svg%3E")`,

  cross: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
} as const;

// Animation classes
export const animations = {
  fadeIn: "animate-in fade-in duration-300",
  slideInFromTop: "animate-in slide-in-from-top-2 duration-300",
  slideInFromBottom: "animate-in slide-in-from-bottom-2 duration-300",
} as const;
