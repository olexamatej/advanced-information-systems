import { BookList } from "@/features/books/components/BookList";

export default function BooksPage() {
  return (
    <div>
      <h2 className="text-2xl font-semibold">Books</h2>
      <p className="mt-2 text-slate-600">Manage the library collection.</p>
      <BookList />
    </div>
  );
}
