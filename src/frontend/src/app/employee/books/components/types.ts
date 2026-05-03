export interface AuthorDto {
  id: string;
  name: string;
  surname: string;
}

export interface TitleWithStats {
  id: string;
  title: string;
  description: string;
  publicationDate: string;
  pages: number;
  genre: string;
  coverImage?: string;
  type: "book" | "magazine";
  isbn?: string;
  issn?: string;
  authors: AuthorDto[];
  totalCopies: number;
  availableCopies: number;
  avgRating: number;
  reviewCount: number;
  activeBorrows: number;
  activeReservations: number;
}
