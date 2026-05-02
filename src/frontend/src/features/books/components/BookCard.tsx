import { Book } from "../types";

export function BookCard({ book }: { book: Book }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="font-medium">{book.title}</h3>
      <p className="text-sm text-slate-600">{book.author}</p>
      <span
        className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
          book.available
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
        }`}
      >
        {book.available ? "Available" : "Borrowed"}
      </span>
    </div>
  );
}
