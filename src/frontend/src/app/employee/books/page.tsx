"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Library, Plus, Book as BookIcon, Newspaper, Copy } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { TitleWithStats } from "./components/types";
import { BookCard } from "./components/BookCard";
import { BookModal } from "./components/BookModal";
import { CopiesModal } from "./components/CopiesModal";
import { DeleteModal } from "./components/DeleteModal";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { TitleList } from "@/lib/api/types";

const GENRES = [
  "Fiction", "NonFiction", "Science", "History", "Biography",
  "Fantasy", "Romance", "Thriller", "Horror", "Poetry",
];

function toTitleWithStats(t: TitleList): TitleWithStats {
  return { ...t, avgRating: 0, reviewCount: 0, activeBorrows: 0 };
}

export default function BookManagementPage() {
  const [titles, setTitles] = useState<TitleWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [genreFilter, setGenreFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isCopiesModalOpen, setIsCopiesModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<TitleWithStats | null>(null);

  const loadTitles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await libraryApi.inventory.listTitles();
      setTitles(list.map(toTitleWithStats));
    } catch {
      // silently fail; titles stays empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTitles();
  }, [loadTitles]);

  const filteredBooks = useMemo(() => {
    return titles.filter((book) => {
      const matchesSearch =
        searchQuery === "" ||
        book.titleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (book.description ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.authors.some(
          (a) =>
            a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.surname.toLowerCase().includes(searchQuery.toLowerCase())
        );
      const matchesType = typeFilter === "All" || book.type === typeFilter;
      const matchesGenre = genreFilter === "All" || book.genre === genreFilter;
      return matchesSearch && matchesType && matchesGenre;
    });
  }, [titles, searchQuery, typeFilter, genreFilter]);

  const stats = useMemo(() => {
    const totalBooks = titles.filter((t) => t.type === "Book").length;
    const totalMagazines = titles.filter((t) => t.type === "Magazine").length;
    const totalCopies = titles.reduce((sum, t) => sum + t.totalCopies, 0);
    const availableCopies = titles.reduce((sum, t) => sum + t.availableCopies, 0);
    return { totalTitles: titles.length, totalBooks, totalMagazines, totalCopies, availableCopies };
  }, [titles]);

  const handleSaved = (title: TitleList) => {
    setTitles((prev) => {
      const exists = prev.find((t) => t.id === title.id);
      if (exists) {
        return prev.map((t) => (t.id === title.id ? toTitleWithStats(title) : t));
      }
      return [toTitleWithStats(title), ...prev];
    });
  };

  const handleDeleteBook = async () => {
    if (!selectedBook) return;
    try {
      await api.delete(apiEndpoints.inventory.title(selectedBook.id));
      setTitles((prev) => prev.filter((t) => t.id !== selectedBook.id));
    } catch {
      // silently fail
    }
    setIsDeleteModalOpen(false);
    setSelectedBook(null);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("All");
    setGenreFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/employee"
        backLabel="Back to Dashboard"
        title="Book Management"
        description="Manage titles, physical copies, and inventory"
        badge={{ icon: Library, text: "Staff Portal" }}
        stats={
          <>
            <HeroStatCard icon={Library} value={stats.totalTitles} label="Titles" color="green" />
            <HeroStatCard icon={BookIcon} value={stats.totalBooks} label="Books" color="beige" />
            <HeroStatCard icon={Newspaper} value={stats.totalMagazines} label="Periodicals" color="orange" />
            <HeroStatCard icon={Copy} value={`${stats.availableCopies}/${stats.totalCopies}`} label="Available" color="red" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by title, author, or description..."
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onClear={clearFilters}
          hasFilters={searchQuery !== "" || typeFilter !== "All" || genreFilter !== "All"}
          actionButton={
            <button
              onClick={() => { setSelectedBook(null); setIsBookModalOpen(true); }}
              className="flex items-center gap-2 px-5 py-3 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Add Title
            </button>
          }
        >
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { label: "All Types", value: "All" },
              { label: "Books", value: "Book" },
              { label: "Periodicals", value: "Magazine" },
            ]}
          />
          <FilterSelect
            label="Genre"
            value={genreFilter}
            onChange={setGenreFilter}
            options={[
              { label: "All Genres", value: "All" },
              ...GENRES.map((g) => ({ label: g, value: g })),
            ]}
          />
        </FilterToolbar>

        <SectionHeader
          title={loading ? "Loading…" : `Titles (${filteredBooks.length})`}
          icon={Library}
        />

        {!loading && filteredBooks.length === 0 ? (
          <EmptyState
            icon={Library}
            title="No titles found"
            description="Try adjusting your search or filter criteria."
            action={
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all"
              >
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="grid gap-4">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onEdit={(b) => { setSelectedBook(b); setIsBookModalOpen(true); }}
                onManageCopies={(b) => { setSelectedBook(b); setIsCopiesModalOpen(true); }}
                onDelete={(b) => { setSelectedBook(b); setIsDeleteModalOpen(true); }}
              />
            ))}
          </div>
        )}
      </div>

      <BookModal
        isOpen={isBookModalOpen}
        onClose={() => { setIsBookModalOpen(false); setSelectedBook(null); }}
        book={selectedBook}
        onSaved={handleSaved}
      />

      <CopiesModal
        isOpen={isCopiesModalOpen}
        onClose={() => { setIsCopiesModalOpen(false); setSelectedBook(null); }}
        title={selectedBook}
        onChanged={loadTitles}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setSelectedBook(null); }}
        book={selectedBook}
        onConfirm={handleDeleteBook}
      />
    </main>
  );
}
