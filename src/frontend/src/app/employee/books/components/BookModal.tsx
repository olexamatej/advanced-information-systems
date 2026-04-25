"use client";

import { useState, useEffect } from "react";
import { ModalForm } from "@/components/ui/Modal";
import { apiGet } from "@/lib/api/fetch";
import { TitleWithStats } from "./types";

interface AuthorDto {
  id: string;
  name: string;
  surname: string;
}

interface TitleDetailDto {
  id: string;
  titleName: string;
  description?: string;
  publicationDate: string;
  pages: number;
  genre: string;
  coverImage?: string;
  type: "Book" | "Magazine";
  isbn?: string;
  issn?: string;
  authors: AuthorDto[];
  totalCopies: number;
  availableCopies: number;
}

interface BookPayload {
  id?: string;
  type: "book" | "magazine";
  titleName: string;
  description: string;
  publicationDate: string;
  pages: number;
  genre: string;
  isbn?: string;
  issn?: string;
  authorIds: string[];
}

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: TitleWithStats | null;
  onSave: (payload: BookPayload) => Promise<void>;
}

export function BookModal({ isOpen, onClose, book, onSave }: BookModalProps) {
  const [formData, setFormData] = useState({
    type: "book" as "book" | "magazine",
    titleName: "",
    description: "",
    publicationDate: "",
    pages: 1,
    genre: "Fiction",
    isbn: "",
    issn: "",
    authorIds: [] as string[],
  });
  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const isEditing = !!book;

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    Promise.all([
      apiGet<AuthorDto[]>("/api/authors"),
      apiGet<{ genres: string[] }>("/api/catalog/meta"),
    ])
      .then(([authorsRes, meta]) => {
        setAuthors(authorsRes);
        setGenres(meta.genres);
      })
      .catch(() => {
        // silently fail or show error
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (book) {
      setLoading(true);
      apiGet<TitleDetailDto>(`/api/inventory/titles/${book.id}`)
        .then((detail) => {
          setFormData({
            type: detail.type.toLowerCase() as "book" | "magazine",
            titleName: detail.titleName,
            description: detail.description || "",
            publicationDate: detail.publicationDate ? detail.publicationDate.split("T")[0] : "",
            pages: detail.pages,
            genre: detail.genre,
            isbn: detail.isbn || "",
            issn: detail.issn || "",
            authorIds: detail.authors.map((a) => a.id),
          });
        })
        .catch(() => {
          // fallback to list data
          setFormData({
            type: book.type,
            titleName: book.title,
            description: book.description || "",
            publicationDate: book.publicationDate ? book.publicationDate.split("T")[0] : "",
            pages: book.pages,
            genre: book.genre,
            isbn: book.isbn || "",
            issn: book.issn || "",
            authorIds: book.authors.map((a) => a.id),
          });
        })
        .finally(() => setLoading(false));
    } else {
      setFormData({
        type: "book",
        titleName: "",
        description: "",
        publicationDate: "",
        pages: 1,
        genre: genres[0] || "Fiction",
        isbn: "",
        issn: "",
        authorIds: [],
      });
    }
  }, [book, isOpen, genres]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        id: book?.id,
        type: formData.type,
        titleName: formData.titleName,
        description: formData.description,
        publicationDate: formData.publicationDate,
        pages: formData.pages,
        genre: formData.genre,
        isbn: formData.type === "book" ? formData.isbn : undefined,
        issn: formData.type === "magazine" ? formData.issn : undefined,
        authorIds: formData.authorIds,
      });
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Book" : "Add New Book"}
      onSubmit={handleSubmit}
      submitLabel={isEditing ? (saving ? "Saving..." : "Save Changes") : (saving ? "Adding..." : "Add Book")}
      size="lg"
    >
      {loading ? (
        <div className="py-8 text-center text-[#A89F91]">Loading...</div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-[#2D3A31] mb-2">Type</label>
            <div className="flex gap-3">
              {["book", "magazine"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: t as "book" | "magazine" })}
                  className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                    formData.type === t
                      ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                      : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2D3A31] mb-2">Title</label>
            <input
              type="text"
              value={formData.titleName}
              onChange={(e) => setFormData({ ...formData, titleName: e.target.value })}
              placeholder="Enter title"
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2D3A31] mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter description"
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2D3A31] mb-2">Genre</label>
              <select
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
                required
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2D3A31] mb-2">Pages</label>
              <input
                type="number"
                value={formData.pages}
                onChange={(e) => setFormData({ ...formData, pages: parseInt(e.target.value) || 1 })}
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
                onChange={(e) => setFormData({ ...formData, publicationDate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2D3A31] mb-2">
                {formData.type === "book" ? "ISBN" : "ISSN"}
              </label>
              <input
                type="text"
                value={formData.type === "book" ? formData.isbn : formData.issn}
                onChange={(e) =>
                  setFormData({ ...formData, [formData.type === "book" ? "isbn" : "issn"]: e.target.value })
                }
                placeholder={formData.type === "book" ? "978-..." : "XXXX-XXXX"}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2D3A31] mb-2">Authors</label>
            <div className="flex flex-wrap gap-2 p-3 border border-[#E6E2DA] rounded-xl max-h-32 overflow-y-auto">
              {authors.map((author) => (
                <button
                  key={author.id}
                  type="button"
                  onClick={() => {
                    const newIds = formData.authorIds.includes(author.id)
                      ? formData.authorIds.filter((id) => id !== author.id)
                      : [...formData.authorIds, author.id];
                    setFormData({ ...formData, authorIds: newIds });
                  }}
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
        </>
      )}
    </ModalForm>
  );
}
