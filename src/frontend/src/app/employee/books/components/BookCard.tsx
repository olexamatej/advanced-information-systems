"use client";

import { Copy, Star, BookOpen, Edit, Trash2 } from "lucide-react";
import GenreBadge from "@/components/ui/GenreBadge";
import TypeBadge from "@/components/ui/TypeBadge";
import TitleCoverArtwork from "@/components/ui/TitleCoverArtwork";
import { TitleWithStats } from "./types";

interface BookCardProps {
  book: TitleWithStats;
  onEdit: (book: TitleWithStats) => void;
  onManageCopies: (book: TitleWithStats) => void;
  onDelete: (book: TitleWithStats) => void;
}

export function BookCard({ book, onEdit, onManageCopies, onDelete }: BookCardProps) {
  const isAvailable = book.availableCopies > 0;

  return (
    <div className="group bg-white rounded-3xl border border-[#E6E2DA] overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row">
        <TitleCoverArtwork
          title={book.title}
          type={book.type}
          genre={book.genre}
          coverImage={book.coverImage}
          className="w-full sm:w-36 h-40 sm:h-auto flex-shrink-0 overflow-hidden"
          fallbackContentClassName="text-5xl opacity-50"
        />

        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <TypeBadge type={book.type} />
                <GenreBadge genre={book.genre} />
                {isAvailable ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Available</span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Unavailable</span>
                )}
              </div>

              <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31] mb-1 line-clamp-1">
                {book.title}
              </h3>

              <p className="text-xs text-[#A89F91] mb-3">
                {book.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
              </p>

              <p className="text-sm text-[#A89F91] line-clamp-2 mb-3">{book.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#A89F91]">
                <span className="flex items-center gap-1">
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {book.availableCopies}/{book.totalCopies} copies
                </span>
                {book.avgRating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-[#C27B66] text-[#C27B66]" strokeWidth={1.5} />
                    {book.avgRating.toFixed(1)} ({book.reviewCount})
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {book.activeBorrows} borrowed | {book.activeReservations} reservations
                </span>
              </div>
            </div>

            <div className="flex sm:flex-col gap-2">
              <button
                onClick={() => onEdit(book)}
                className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"
                title="Edit"
              >
                <Edit className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onManageCopies(book)}
                className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"
                title="Manage Copies"
              >
                <Copy className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onDelete(book)}
                className="p-2 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
