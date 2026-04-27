"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";
import { apiGet } from "@/lib/api/fetch";
import { AuthorDto, TitleWithStats } from "./types";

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
  coverImageUrl: string;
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
  authors: AuthorDto[];
  onSave: (payload: BookPayload) => Promise<void>;
}

export function BookModal({ isOpen, onClose, book, authors, onSave }: BookModalProps) {
  const [formData, setFormData] = useState({
    type: "book" as "book" | "magazine",
    titleName: "",
    description: "",
    coverImageUrl: "",
    publicationDate: "",
    pages: 1,
    genre: "Fiction",
    isbn: "",
    issn: "",
    authorIds: [] as string[],
  });
  const [authorSearchQuery, setAuthorSearchQuery] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const isEditing = !!book;

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    apiGet<{ genres: string[] }>("/api/catalog/meta")
      .then((meta) => {
        setGenres(meta.genres);
      })
      .catch(() => {
        // silently fail or show error
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setAuthorSearchQuery("");
    if (book) {
      setLoading(true);
      apiGet<TitleDetailDto>(`/api/inventory/titles/${book.id}`)
        .then((detail) => {
          setFormData({
            type: detail.type.toLowerCase() as "book" | "magazine",
            titleName: detail.titleName,
            description: detail.description || "",
            coverImageUrl: detail.coverImage || "",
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
            coverImageUrl: book.coverImage || "",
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
        coverImageUrl: "",
        publicationDate: "",
        pages: 1,
        genre: genres[0] || "Fiction",
        isbn: "",
        issn: "",
        authorIds: [],
      });
    }
  }, [book, isOpen, genres]);

  useEffect(() => {
    const availableAuthorIds = new Set(authors.map((author) => author.id));
    setFormData((current) => {
      const nextAuthorIds = current.authorIds.filter((authorId) =>
        availableAuthorIds.has(authorId)
      );

      if (nextAuthorIds.length === current.authorIds.length) {
        return current;
      }

      return {
        ...current,
        authorIds: nextAuthorIds,
      };
    });
  }, [authors]);

  const selectedAuthors = useMemo(() => {
    return authors
      .filter((author) => formData.authorIds.includes(author.id))
      .sort((left, right) =>
        `${left.name} ${left.surname}`.localeCompare(`${right.name} ${right.surname}`)
      );
  }, [authors, formData.authorIds]);

  const authorOptions = useMemo(() => {
    const normalizedQuery = authorSearchQuery.trim().toLowerCase();
    const sortedAuthors = [...authors].sort((left, right) =>
      `${left.name} ${left.surname}`.localeCompare(`${right.name} ${right.surname}`)
    );

    if (!normalizedQuery) {
      return sortedAuthors
        .filter((author) => !formData.authorIds.includes(author.id))
        .slice(0, 10);
    }

    return sortedAuthors.filter(
      (author) =>
        !formData.authorIds.includes(author.id) &&
        `${author.name} ${author.surname}`.toLowerCase().includes(normalizedQuery)
    );
  }, [authorSearchQuery, authors, formData.authorIds]);

  const toggleAuthor = (authorId: string) => {
    setFormData((current) => ({
      ...current,
      authorIds: current.authorIds.includes(authorId)
        ? current.authorIds.filter((id) => id !== authorId)
        : [...current.authorIds, authorId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        id: book?.id,
        type: formData.type,
        titleName: formData.titleName,
        description: formData.description,
        coverImageUrl: formData.coverImageUrl.trim(),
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

          <div>
            <label className="block text-sm font-medium text-[#2D3A31] mb-2">Cover Image URL</label>
            <input
              type="text"
              value={formData.coverImageUrl}
              onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
              placeholder="https://example.com/cover.jpg or /covers/local-cover.jpg"
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            />
            <p className="mt-2 text-xs text-[#A89F91]">
              Optional. You can use an external `https://` image or an internal path like `/covers/book.jpg`.
            </p>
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
            <div className="rounded-2xl border border-[#E6E2DA] bg-[#FCFBF8] p-4 space-y-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89F91]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={authorSearchQuery}
                  onChange={(event) => setAuthorSearchQuery(event.target.value)}
                  placeholder="Filter authors by first or last name..."
                  className="w-full rounded-xl border border-[#E6E2DA] py-3 pl-11 pr-4 text-sm text-[#2D3A31] transition-all focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-[#A89F91]">
                  Selected authors
                </p>
                {selectedAuthors.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#E6E2DA] px-4 py-3 text-sm text-[#A89F91]">
                    No authors selected yet.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedAuthors.map((author) => (
                      <button
                        key={author.id}
                        type="button"
                        onClick={() => toggleAuthor(author.id)}
                        className="rounded-full bg-[#2D3A31] px-3 py-1.5 text-sm text-white transition-colors hover:bg-[#1F2A23]"
                      >
                        {author.name} {author.surname}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A89F91]">
                    Available authors
                  </p>
                  <p className="text-xs text-[#A89F91]">
                    {authorSearchQuery.trim() === ""
                      ? "Showing 10 authors. Start typing to narrow the list."
                      : `${authorOptions.length} matches`}
                  </p>
                </div>

                {authorOptions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#E6E2DA] px-4 py-3 text-sm text-[#A89F91]">
                    No authors match this filter.
                  </div>
                ) : (
                  <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
                    {authorOptions.map((author) => (
                      <button
                        key={author.id}
                        type="button"
                        onClick={() => toggleAuthor(author.id)}
                        className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                          formData.authorIds.includes(author.id)
                            ? "bg-[#2D3A31] text-white"
                            : "bg-[#F9F8F4] text-[#2D3A31] hover:bg-[#E6E2DA]"
                        }`}
                      >
                        {author.name} {author.surname}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </ModalForm>
  );
}
