import type { TitleList } from "@/lib/api/types";

export interface TitleWithStats extends TitleList {
  description?: string | null;
  avgRating: number;
  reviewCount: number;
  activeBorrows: number;
}
