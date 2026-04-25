"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Library, Plus, Book as BookIcon, Newspaper, Copy } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api/fetch";
import { TitleWithStats } from "./components/types";
import { BookCard } from "./components/BookCard";
import { BookModal } from "./components/BookModal";
import { CopiesModal } from "./components/CopiesModal";
import { DeleteModal } from "./components/DeleteModal";

interface TitleListItemDto {
  id: string;
  titleName: string;
  genre: string;
  publicationDate: string;
  pages: number;
  coverImage?: string;
  type: "Book" | "Magazine";
  isbn?: string;
  issn?: string;
  authors: { id: string; name: string; surname: string }[];
  totalCopies: number;
  availableCopies: number;
}

interface CopyDto {
  id: string;
  evidenceIdentifier: string;
  titleId: string;
  titleName?: string;
  state: "Available" | "Borrowed" | "Reserved" | "Lost" | "Damaged";
  purchaseDate: string;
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

export default function BookManagementPage() {
  const [titles, setTitles] = useState<TitleWithStats[]>([]);
  const [copies, setCopies] = useState<CopyDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [genreFilter, setGenreFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isCopiesModalOpen, setIsCopiesModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<TitleWithStats | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [titlesRes, copiesRes] = await Promise.all([
        apiGet<TitleListItemDto[]>("/api/inventory/titles"),
        apiGet<CopyDto[]>("/api/inventory/copies"),
      ]);
      const mapped = titlesRes.map((t) => ({
        id: t.id,
        title: t.titleName,
        description: "",
        publicationDate: t.publicationDate,
        pages: t.pages,
        genre: t.genre,
        coverImage: t.coverImage,
        type: t.type.toLowerCase() as "book" | "magazine",
        isbn: t.isbn,
        issn: t.issn,
        authors: t.authors,
        totalCopies: t.totalCopies,
        availableCopies: t.availableCopies,
        avgRating: 0,
        reviewCount: 0,
        activeBorrows: 0,
      }));
      setTitles(mapped);
      setCopies(copiesRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredBooks = useMemo(() => {
    return titles.filter((book) => {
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
  }, [titles, searchQuery, typeFilter, genreFilter]);

  const stats = useMemo(() => {
    const totalBooks = titles.filter((t) => t.type === "book").length;
    const totalMagazines = titles.filter((t) => t.type === "magazine").length;
    const totalCopies = copies.length;
    const availableCopies = titles.reduce((sum, t) => sum + t.availableCopies, 0);
    return {
      totalTitles: titles.length,
      totalBooks,
      totalMagazines,
      totalCopies,
      availableCopies,
    };
  }, [titles, copies]);

  const handleSaveBook = async (payload: BookPayload) => {
    if (payload.id) {
      const updated = await apiPut<TitleListItemDto>(`/api/inventory/titles/${payload.id}`, {
        id: payload.id,
        titleName: payload.titleName,
        description: payload.description,
        publicationDate: payload.publicationDate,
        pages: payload.pages,
        genre: payload.genre,
        authorIds: payload.authorIds,
      });
      setTitles((prev) =>
        prev.map((t) =>
          t.id === updated.id
            ? {
                ...t,
                title: updated.titleName,
                genre: updated.genre,
                publicationDate: updated.publicationDate,
                pages: updated.pages,
                authors: updated.authors,
                type: updated.type.toLowerCase() as "book" | "magazine",
                isbn: updated.isbn,
                issn: updated.issn,
              }
            : t
        )
      );
    } else {
      const endpoint = payload.type === "book" ? "/api/inventory/titles/books" : "/api/inventory/titles/magazines";
      const created = await apiPost<TitleListItemDto>(endpoint, {
        titleName: payload.titleName,
        description: payload.description,
        publicationDate: payload.publicationDate,
        pages: payload.pages,
        genre: payload.genre,
        isbn: payload.isbn,
        issn: payload.issn,
        authorIds: payload.authorIds,
      });
      const mapped: TitleWithStats = {
        id: created.id,
        title: created.titleName,
        description: payload.description,
        genre: created.genre,
        publicationDate: created.publicationDate,
        pages: created.pages,
        coverImage: created.coverImage,
        type: created.type.toLowerCase() as "book" | "magazine",
        isbn: created.isbn,
        issn: created.issn,
        authors: created.authors,
        totalCopies: created.totalCopies,
        availableCopies: created.availableCopies,
        avgRating: 0,
        reviewCount: 0,
        activeBorrows: 0,
      };
      setTitles((prev) => [...prev, mapped]);
    }
  };

  const handleDeleteBook = async () => {
    if (!selectedBook) return;
    try {
      await apiDelete(`/api/inventory/titles/${selectedBook.id}`);
      setTitles((prev) => prev.filter((t) => t.id !== selectedBook.id));
      setCopies((prev) => prev.filter((c) => c.titleId !== selectedBook.id));
      setIsDeleteModalOpen(false);
      setSelectedBook(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleAddCopy = async (titleId: string, state: CopyDto["state"]) => {
    try {
      const created = await apiPost<CopyDto>("/api/inventory/copies", {
        titleId,
        purchaseDate: new Date().toISOString(),
        state,
      });
      setCopies((prev) => [...prev, created]);
      setTitles((prev) =>
        prev.map((t) =>
          t.id === titleId ? { ...t, totalCopies: t.totalCopies + 1, availableCopies: state === "Available" ? t.availableCopies + 1 : t.availableCopies } : t
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add copy");
    }
  };

  const handleDeleteCopy = async (copyId: string) => {
    try {
      await apiDelete(`/api/inventory/copies/${copyId}`);
      const copy = copies.find((c) => c.id === copyId);
      setCopies((prev) => prev.filter((c) => c.id !== copyId));
      if (copy) {
        setTitles((prev) =>
          prev.map((t) =>
            t.id === copy.titleId
              ? { ...t, totalCopies: Math.max(0, t.totalCopies - 1), availableCopies: copy.state === "Available" ? Math.max(0, t.availableCopies - 1) : t.availableCopies }
              : t
          )
        );
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete copy");
    }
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

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="text-[#A89F91]">Loading...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="text-[#C27B66]">{error}</div>
      </main>
    );
  }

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
            options={[{ label: "All Genres", value: "All" }, ...Array.from(new Set(titles.map((t) => t.genre))).map((g) => ({ label: g, value: g }))]}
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
