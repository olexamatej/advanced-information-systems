"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiGet } from "@/lib/api/fetch";
import { BookCard } from "./BookCard";
import { Book, TitleListItemDto, mapTitleToBook } from "../types";

export function BookList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiGet<TitleListItemDto[]>("/api/catalog/titles")
      .then((data) => {
        if (!active) {
          return;
        }

        const mappedBooks = (Array.isArray(data) ? data : [])
          .map(mapTitleToBook)
          .filter((book): book is Book => book !== null);

        setBooks(mappedBooks);
      })
      .catch((err) => {
        if (!active) {
          return;
        }

        setError(err instanceof Error ? err.message : "Failed to load books.");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mt-6 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-8">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
        No books found in the database.
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
