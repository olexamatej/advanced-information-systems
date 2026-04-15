"use client";

import { useState, useMemo } from "react";
import {
  mockTitles,
  mockPhysicalCopies,
  mockBorrows,
  getTotalCopiesCount,
  getAvailableCopiesCount,
  getAverageRating,
  getReviewsByTitleId,
  Genre,
  Book,
  Magazine,
  PhysicalCopy,
  PhysicalCopyState,
} from "@/lib/mockData";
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

export default function BookManagementPage() {
  const [titles, setTitles] = useState<(Book | Magazine)[]>(mockTitles);
  const [copies, setCopies] = useState<PhysicalCopy[]>(mockPhysicalCopies);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [genreFilter, setGenreFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isCopiesModalOpen, setIsCopiesModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<TitleWithStats | null>(null);

  const titlesWithStats: TitleWithStats[] = useMemo(() => {
    return titles.map((title) => ({
      ...title,
      type: "type" in title ? title.type : "book",
      totalCopies: getTotalCopiesCount(title.id),
      availableCopies: getAvailableCopiesCount(title.id),
      avgRating: getAverageRating(title.id),
      reviewCount: getReviewsByTitleId(title.id).length,
      activeBorrows: mockBorrows.filter(
        (b) =>
          b.borrowState === "Active" &&
          copies.find((c) => c.evidenceIdentifier === b.copyEvidenceIdentifier)?.titleId === title.id
      ).length,
    }));
  }, [titles, copies]);

  const filteredBooks = useMemo(() => {
    return titlesWithStats.filter((book) => {
      const matchesSearch =
        searchQuery === "" ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.authors.some(
          (a) =>
            a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.surname.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesType = typeFilter === "All" || book.type === typeFilter;
      const matchesGenre = genreFilter === "All" || book.genre === genreFilter;

      return matchesSearch && matchesType && matchesGenre;
    });
  }, [titlesWithStats, searchQuery, typeFilter, genreFilter]);

  const stats = useMemo(() => {
    const totalBooks = titles.filter((t) => t.type === "book").length;
    const totalMagazines = titles.filter((t) => t.type === "magazine").length;
    const totalCopies = copies.length;
    const availableCopies = titles.reduce((sum, t) => sum + getAvailableCopiesCount(t.id), 0);
    return {
      totalTitles: titles.length,
      totalBooks,
      totalMagazines,
      totalCopies,
      availableCopies,
    };
  }, [titles, copies]);

  const handleSaveBook = (bookData: Partial<Book | Magazine>) => {
    if (selectedBook) {
      setTitles(titles.map((t) => (t.id === selectedBook.id ? { ...t, ...bookData } as Book | Magazine : t)));
    } else {
      const newId = Math.max(...titles.map((t) => t.id), 0) + 1;
      const newBook = { ...bookData, id: newId } as Book | Magazine;
      setTitles([...titles, newBook]);
    }
  };

  const handleDeleteBook = () => {
    if (selectedBook) {
      setTitles(titles.filter((t) => t.id !== selectedBook.id));
      setCopies(copies.filter((c) => c.titleId !== selectedBook.id));
      setIsDeleteModalOpen(false);
      setSelectedBook(null);
    }
  };

  const handleAddCopy = (titleId: number, state: PhysicalCopyState) => {
    const newCopy: PhysicalCopy = {
      evidenceIdentifier: `copy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      titleId,
      purchaseDate: new Date().toISOString().split("T")[0],
      state,
    };
    setCopies([...copies, newCopy]);
  };

  const handleDeleteCopy = (copyId: string) => {
    setCopies(copies.filter((c) => c.evidenceIdentifier !== copyId));
  };

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("All");
    setGenreFilter("All");
  };

  const openEditModal = (book: TitleWithStats) => {
    setSelectedBook(book);
    setIsBookModalOpen(true);
  };

  const openAddModal = () => {
    setSelectedBook(null);
    setIsBookModalOpen(true);
  };

  const openCopiesModal = (book: TitleWithStats) => {
    setSelectedBook(book);
    setIsCopiesModalOpen(true);
  };

  const openDeleteModal = (book: TitleWithStats) => {
    setSelectedBook(book);
    setIsDeleteModalOpen(true);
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
              onClick={openAddModal}
              className="flex items-center gap-2 px-5 py-3 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Add Book
            </button>
          }
        >
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { label: "All Types", value: "All" },
              { label: "Books", value: "book" },
              { label: "Periodicals", value: "magazine" },
            ]}
          />
          <FilterSelect
            label="Genre"
            value={genreFilter}
            onChange={setGenreFilter}
            options={[{ label: "All Genres", value: "All" }, ...Object.values(Genre).map((g) => ({ label: g, value: g }))]}
          />
        </FilterToolbar>

        <SectionHeader title={`Books (${filteredBooks.length})`} icon={Library} />

        {filteredBooks.length === 0 ? (
          <EmptyState
            icon={Library}
            title="No books found"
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
                onEdit={openEditModal}
                onManageCopies={openCopiesModal}
                onDelete={openDeleteModal}
              />
            ))}
          </div>
        )}
      </div>

      <BookModal
        isOpen={isBookModalOpen}
        onClose={() => {
          setIsBookModalOpen(false);
          setSelectedBook(null);
        }}
        book={selectedBook}
        onSave={handleSaveBook}
      />

      <CopiesModal
        isOpen={isCopiesModalOpen}
        onClose={() => {
          setIsCopiesModalOpen(false);
          setSelectedBook(null);
        }}
        title={selectedBook}
        copies={copies}
        onAddCopy={handleAddCopy}
        onDeleteCopy={handleDeleteCopy}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedBook(null);
        }}
        book={selectedBook}
        onConfirm={handleDeleteBook}
      />
    </main>
  );
}
