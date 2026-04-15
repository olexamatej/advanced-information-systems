import { Title, Book, Magazine, PhysicalCopy } from "@/lib/mockData";

export interface TitleWithStats extends Title {
  type: "book" | "magazine";
  totalCopies: number;
  availableCopies: number;
  avgRating: number;
  reviewCount: number;
  activeBorrows: number;
}
