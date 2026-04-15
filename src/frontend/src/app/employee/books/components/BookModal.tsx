"use client";

import { useState } from "react";
import { User, Book, Calendar } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";
import { Genre, mockAuthors, Book as BookType, Magazine } from "@/lib/mockData";
import { TitleWithStats } from "./types";

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: TitleWithStats | null;
  onSave: (bookData: Partial<BookType | Magazine>) => void;
}

export function BookModal({ isOpen, onClose, book, onSave }: BookModalProps) {
  const [formData, setFormData] = useState({
    type: "book" as "book" | "magazine",
    title: "",
    description: "",
    publicationDate: "",
    pages: 0,
    genre: Genre.FICTION,
    isbn: "",
    issn: "",
    authorIds: [] as number[],
  });

  const isEditing = !!book;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const baseData = {
      title: formData.title,
      description: formData.description,
      publicationDate: formData.publicationDate,
      pages: formData.pages,
      genre: formData.genre,
      coverImage: "/covers/default.jpg",
      authors: mockAuthors.filter((a) => formData.authorIds.includes(a.id)),
    };

    if (formData.type === "book") {
      onSave({ ...baseData, type: "book", isbn: formData.isbn } as BookType);
    } else {
      onSave({ ...baseData, type: "magazine", issn: formData.issn } as Magazine);
    }
    onClose();
  };

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Book" : "Add New Book"}
      onSubmit={handleSubmit}
      submitLabel={isEditing ? "Save Changes" : "Add Book"}
      size="lg"
    >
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
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
            onChange={(e) => setFormData({ ...formData, genre: e.target.value as Genre })}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            required
          >
            {Object.values(Genre).map((genre) => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">Pages</label>
          <input
            type="number"
            value={formData.pages}
            onChange={(e) => setFormData({ ...formData, pages: parseInt(e.target.value) })}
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
          {mockAuthors.map((author) => (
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
    </ModalForm>
  );
}
