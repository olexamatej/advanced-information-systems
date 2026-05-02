export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  publishedYear?: number;
  available: boolean;
  availableCopies: number;
  totalCopies: number;
}

export interface TitleListAuthorDto {
  name: string;
  surname: string;
}

export interface TitleListItemDto {
  id: string;
  type: "Book" | "Magazine";
  titleName: string;
  publicationDate: string;
  pages: number;
  genre: string;
  isbn?: string | null;
  authors: TitleListAuthorDto[];
  totalCopies: number;
  availableCopies: number;
}

export function mapTitleToBook(item: TitleListItemDto): Book | null {
  if (item.type !== "Book") {
    return null;
  }

  const publicationDate = new Date(item.publicationDate);
  const publishedYear = Number.isNaN(publicationDate.getTime())
    ? undefined
    : publicationDate.getFullYear();

  return {
    id: item.id,
    title: item.titleName,
    author:
      item.authors.map((author) => `${author.name} ${author.surname}`).join(", ") ||
      "Unknown author",
    isbn: item.isbn ?? "",
    publishedYear,
    available: item.availableCopies > 0,
    availableCopies: item.availableCopies,
    totalCopies: item.totalCopies,
  };
}
