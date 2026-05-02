"use client";

import { useState, useEffect } from "react";
import { ModalForm } from "@/components/ui/Modal";
import { api, ApiError } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { TitleList, AuthorList } from "@/lib/api/types";
import type { Genre } from "@/lib/api/endpoints";
import { TitleWithStats } from "./types";

const GENRES: Genre[] = [
  "Fiction", "NonFiction", "Science", "History", "Biography",
  "Fantasy", "Romance", "Thriller", "Horror", "Poetry",
];

interface BookSaveData {
  type: "Book" | "Magazine";
  titleName: string;
  description: string;
  publicationDate: string;
  pages: number;
  genre: Genre;
  isbn: string | null;
  issn: string | null;
  authorIds: string[];
}

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: TitleWithStats | null;
  onSaved: (title: TitleList) => void;
}

export function BookModal({ isOpen, onClose, book, onSaved }: BookModalProps) {
  const [authors, setAuthors] = useState<AuthorList[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultForm = (): BookSaveData => ({
    type: "Book",
    titleName: "",
    description: "",
    publicationDate: "",
    pages: 0,
    genre: "Fiction",
    isbn: null,
    issn: null,
    authorIds: [],
  });

  const [formData, setFormData] = useState<BookSaveData>(defaultForm);

  useEffect(() => {
    if (isOpen) {
      libraryApi.authors.list().then(setAuthors).catch(() => {});
      if (book) {
        setFormData({
          type: book.type,
          titleName: book.titleName,
          description: book.description ?? "",
          publicationDate: book.publicationDate,
          pages: book.pages,
          genre: book.genre as Genre,
          isbn: book.isbn,
          issn: book.issn,
          authorIds: book.authors.map((a) => a.id),
        });
      } else {
        setFormData(defaultForm());
      }
      setError(null);
    }
  }, [isOpen, book]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      let result: TitleList;
      if (book) {
        result = await api.put<TitleList>(apiEndpoints.inventory.title(book.id), formData);
      } else {
        result = await api.post<TitleList>(apiEndpoints.inventory.createTitle, formData);
      }
      onSaved(result);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors[0] ?? "Failed to save.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAuthor = (authorId: string) => {
    setFormData((prev) => ({
      ...prev,
      authorIds: prev.authorIds.includes(authorId)
        ? prev.authorIds.filter((id) => id !== authorId)
        : [...prev.authorIds, authorId],
    }));
  };

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={onClose}
      title={book ? "Edit Title" : "Add New Title"}
      onSubmit={handleSubmit}
      submitLabel={submitting ? "Saving…" : book ? "Save Changes" : "Add Title"}
      size="lg"
    >
      {error && (
        <div className="px-4 py-3 rounded-xl bg-[#C27B66]/10 text-[#C27B66] text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Type</label>
        <div className="flex gap-3">
          {(["Book", "Magazine"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, type: t }))}
              className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                formData.type === t
                  ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                  : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Title</label>
        <input
          type="text"
          value={formData.titleName}
          onChange={(e) => setFormData((prev) => ({ ...prev, titleName: e.target.value }))}
          placeholder="Enter title name"
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Enter description"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">Genre</label>
          <select
            value={formData.genre}
            onChange={(e) => setFormData((prev) => ({ ...prev, genre: e.target.value as Genre }))}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            required
          >
            {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">Pages</label>
          <input
            type="number"
            value={formData.pages}
            onChange={(e) => setFormData((prev) => ({ ...prev, pages: parseInt(e.target.value) || 0 }))}
            min={1}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">Publication Date</label>
          <input
            type="date"
            value={formData.publicationDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, publicationDate: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">
            {formData.type === "Book" ? "ISBN" : "ISSN"}
          </label>
          <input
            type="text"
            value={formData.type === "Book" ? (formData.isbn ?? "") : (formData.issn ?? "")}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                [formData.type === "Book" ? "isbn" : "issn"]: e.target.value || null,
              }))
            }
            placeholder={formData.type === "Book" ? "978-…" : "XXXX-XXXX"}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Authors</label>
        <div className="flex flex-wrap gap-2 p-3 border border-[#E6E2DA] rounded-xl max-h-32 overflow-y-auto">
          {authors.length === 0 && (
            <span className="text-sm text-[#A89F91]">Loading authors…</span>
          )}
          {authors.map((author) => (
            <button
              key={author.id}
              type="button"
              onClick={() => toggleAuthor(author.id)}
              className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                formData.authorIds.includes(author.id)
                  ? "bg-[#2D3A31] text-white"
                  : "bg-[#F9F8F4] text-[#2D3A31] hover:bg-[#E6E2DA]"
              }`}
            >
              {author.name} {author.surname}
            </button>
          ))}
        </div>
      </div>
    </ModalForm>
  );
}
