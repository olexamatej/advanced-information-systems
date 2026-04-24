import { BookCard } from "./BookCard";
import { Book } from "../types";

const mockBooks: Book[] = [
  { id: "1", title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565", publishedYear: 1925, available: true },
  { id: "2", title: "1984", author: "George Orwell", isbn: "9780451524935", publishedYear: 1949, available: false },
  { id: "3", title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "9780061120084", publishedYear: 1960, available: true },
];

export function BookList() {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {mockBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
