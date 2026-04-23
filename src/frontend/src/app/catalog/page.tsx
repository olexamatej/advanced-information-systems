"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { TitleList } from "@/lib/api/types";
import {
  Search,
  BookOpen,
  Newspaper,
  XCircle,
  Filter,
  ChevronDown,
  Grid3X3,
  List,
  Leaf,
  Library,
  ArrowRight,
} from "lucide-react";
import { getGenreStyle, svgPatterns } from "@/lib/theme";
import GenreBadge from "@/components/ui/GenreBadge";
import TypeBadge from "@/components/ui/TypeBadge";
import AvailabilityBadge from "@/components/ui/AvailabilityBadge";
import AvailabilityBar from "@/components/ui/AvailabilityBar";
import StatsItem from "@/components/ui/StatsItem";
import EmptyState from "@/components/ui/EmptyState";
import TitleMeta from "@/components/ui/TitleMeta";
import HeroBackground from "@/components/ui/HeroBackground";

const BACKEND_GENRES = [
  "Fiction", "NonFiction", "Science", "History", "Biography",
  "Fantasy", "Romance", "Thriller", "Horror", "Poetry",
];

function CatalogStats({
  total, books, magazines, available,
}: { total: number; books: number; magazines: number; available: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-6">
      <div className="flex items-center gap-8">
        <StatsItem icon={Library} label="Total" value={total} />
        <StatsItem icon={BookOpen} iconBgColor="green" label="Books" value={books} />
        <StatsItem icon={Newspaper} iconBgColor="orange" label="Periodicals" value={magazines} />
        <StatsItem icon={Library} iconBgColor="beige" label="Available" value={available} />
      </div>
    </div>
  );
}

function FilterPanel({
  selectedGenre, selectedType, onGenreChange, onTypeChange, onClear,
}: {
  selectedGenre: string; selectedType: string;
  onGenreChange: (g: string) => void; onTypeChange: (t: string) => void; onClear: () => void;
}) {
  const hasFilters = selectedGenre !== "All" || selectedType !== "All";
  return (
    <div className="mt-6 pt-6 border-t border-[#E6E2DA] animate-in slide-in-from-top-2 duration-300">
      <div className="flex flex-wrap gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#A89F91] tracking-wider uppercase">Genre</label>
          <select
            value={selectedGenre}
            onChange={(e) => onGenreChange(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-[#E6E2DA] bg-white text-sm text-[#2D3A31] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300 min-w-[160px]"
          >
            <option value="All">All Genres</option>
            {BACKEND_GENRES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#A89F91] tracking-wider uppercase">Format</label>
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-[#E6E2DA] bg-white text-sm text-[#2D3A31] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300 min-w-[160px]"
          >
            <option value="All">All Formats</option>
            <option value="Book">Books Only</option>
            <option value="Magazine">Periodicals Only</option>
          </select>
        </div>

        {hasFilters && (
          <div className="flex items-end">
            <button onClick={onClear} className="px-5 py-2.5 text-sm text-[#C27B66] hover:text-[#A05A45] hover:bg-[#C27B66]/5 rounded-full transition-colors duration-300">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function GridCard({ title, isHovered, onHover }: {
  title: TitleList; isHovered: boolean; onHover: (id: string | null) => void;
}) {
  const genreStyle = getGenreStyle(title.genre);
  return (
    <Link
      href={`/catalog/${title.id}`}
      className="group relative bg-white rounded-3xl shadow-sm border border-[#E6E2DA] overflow-hidden transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
      onMouseEnter={() => onHover(title.id)}
      onMouseLeave={() => onHover(null)}
    >
      <div className={`h-52 bg-gradient-to-br ${genreStyle.gradient} relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: svgPatterns.dots }} />
        <div className="absolute top-4 left-4">
          <TypeBadge type={title.type.toLowerCase() as "book" | "magazine"} variant="glass" />
        </div>
        <div className="absolute top-4 right-4">
          <AvailabilityBadge isAvailable={title.availableCopies > 0} variant="glass" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl opacity-30 mb-2">
            {title.type === "Book" ? "📚" : "📰"}
          </div>
        </div>
        <div className={`absolute inset-0 bg-[#2D3A31]/70 flex items-center justify-center transition-opacity duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`}>
          <button className="group/btn flex items-center gap-2 px-6 py-3 bg-white text-[#2D3A31] rounded-full font-medium transition-transform duration-300 hover:scale-105">
            <span>View Details</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <GenreBadge genre={title.genre} />
        </div>
        <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] line-clamp-2 leading-tight mb-3">
          {title.titleName}
        </h3>
        <p className="text-sm text-[#A89F91] line-clamp-2 mb-4 leading-relaxed">
          {title.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
        </p>
        <div className="mt-5 pt-5 border-t border-[#E6E2DA]">
          <AvailabilityBar available={title.availableCopies} total={title.totalCopies} />
        </div>
      </div>
    </Link>
  );
}

function ListCard({ title }: { title: TitleList }) {
  const genreStyle = getGenreStyle(title.genre);
  return (
    <Link
      href={`/catalog/${title.id}`}
      className="group block bg-white rounded-3xl shadow-sm border border-[#E6E2DA] overflow-hidden hover:shadow-lg transition-all duration-500"
    >
      <div className="flex flex-col sm:flex-row">
        <div className={`w-full sm:w-1.5 bg-gradient-to-b ${genreStyle.gradient}`} />
        <div className="flex-1 p-6 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <TypeBadge type={title.type.toLowerCase() as "book" | "magazine"} />
              <GenreBadge genre={title.genre} />
              <AvailabilityBadge isAvailable={title.availableCopies > 0} />
            </div>
            <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-2">
              {title.titleName}
            </h3>
            <p className="text-sm text-[#A89F91] mb-3 line-clamp-1">
              {title.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
            </p>
            <TitleMeta title={title} compact />
          </div>
          <div className="flex items-center gap-6 sm:border-l sm:border-[#E6E2DA] sm:pl-6">
            <div className="text-center">
              <div className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#2D3A31]">
                {title.availableCopies}
                <span className="text-sm text-[#A89F91] font-normal">/{title.totalCopies}</span>
              </div>
              <div className="text-xs text-[#A89F91] tracking-wider uppercase">copies</div>
            </div>
            <div className="flex items-center gap-2 px-6 py-2.5 bg-[#2D3A31] text-white rounded-full text-sm font-medium group-hover:bg-[#8C9A84] transition-colors duration-300">
              <span>View</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function ViewToggle({ viewMode, onChange }: { viewMode: "grid" | "list"; onChange: (m: "grid" | "list") => void }) {
  return (
    <div className="flex items-center bg-[#F9F8F4] rounded-full p-1 border border-[#E6E2DA]">
      <button onClick={() => onChange("grid")} className={`p-2.5 rounded-full transition-all duration-300 ${viewMode === "grid" ? "bg-[#2D3A31] text-white shadow-md" : "text-[#A89F91] hover:text-[#2D3A31]"}`} aria-label="Grid view">
        <Grid3X3 className="w-4 h-4" strokeWidth={1.5} />
      </button>
      <button onClick={() => onChange("list")} className={`p-2.5 rounded-full transition-all duration-300 ${viewMode === "list" ? "bg-[#2D3A31] text-white shadow-md" : "text-[#A89F91] hover:text-[#2D3A31]"}`} aria-label="List view">
        <List className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}

export default function CatalogPage() {
  const [titles, setTitles] = useState<TitleList[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const fetchTitles = useCallback(async () => {
    setLoading(true);
    try {
      const url = apiEndpoints.catalog.titles({
        search: searchQuery || undefined,
        genre: selectedGenre !== "All" ? (selectedGenre as any) : undefined,
      });
      const data = await api.get<TitleList[]>(url);
      const filtered = selectedType !== "All"
        ? data.filter((t) => t.type === selectedType)
        : data;
      setTitles(filtered);
    } catch {
      setTitles([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedGenre, selectedType]);

  useEffect(() => {
    const timer = setTimeout(fetchTitles, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchTitles, searchQuery]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGenre("All");
    setSelectedType("All");
  };

  const totalBooks = titles.filter((t) => t.type === "Book").length;
  const totalMagazines = titles.filter((t) => t.type === "Magazine").length;
  const availableCount = titles.filter((t) => t.availableCopies > 0).length;

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <div className="relative overflow-hidden bg-[#2D3A31]">
        <HeroBackground showPattern pattern="cross" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 text-white/80 text-xs tracking-widest uppercase font-medium mb-8">
              <Leaf className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Curated Collection</span>
            </div>
            <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl lg:text-6xl text-white mb-6 leading-[1.1]">
              Discover Your Next{" "}
              <em className="text-[#8C9A84] not-italic">Literary</em> Journey
            </h1>
            <p className="text-lg text-white/60 max-w-xl mx-auto mb-12 font-light leading-relaxed">
              Browse our thoughtfully curated collection of books and periodicals.
            </p>
            <div className="max-w-2xl mx-auto relative">
              <div className="absolute inset-0 bg-[#8C9A84]/20 rounded-full blur-2xl" />
              <div className="relative flex items-center bg-[#F9F8F4] rounded-full shadow-xl overflow-hidden border border-[#E6E2DA]">
                <div className="pl-6">
                  <Search className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
                </div>
                <input
                  type="text"
                  placeholder="Search titles or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-5 text-base text-[#2D3A31] placeholder-[#A89F91] bg-transparent border-none outline-none font-[family-name:var(--font-body)]"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="pr-4 text-[#A89F91] hover:text-[#2D3A31] transition-colors duration-300" aria-label="Clear search">
                    <XCircle className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                )}
                <div className="hidden sm:flex px-5 py-2 mr-2 bg-[#DCCFC2]/50 rounded-full text-sm text-[#6B6258]">
                  {titles.length} works
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <CatalogStats total={titles.length} books={totalBooks} magazines={totalMagazines} available={availableCount} />
            <div className="flex items-center gap-3">
              <ViewToggle viewMode={viewMode} onChange={setViewMode} />
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-300 ${showFilters ? "bg-[#2D3A31] border-[#2D3A31] text-white" : "bg-white border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"}`}
              >
                <Filter className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-sm font-medium">Filters</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}`} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          {showFilters && (
            <FilterPanel
              selectedGenre={selectedGenre}
              selectedType={selectedType}
              onGenreChange={setSelectedGenre}
              onTypeChange={setSelectedType}
              onClear={() => { setSelectedGenre("All"); setSelectedType("All"); }}
            />
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-2 border-[#8C9A84] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : titles.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No works found"
            description="We couldn't find any titles matching your search. Try adjusting your filters or search terms."
            action={
              <button onClick={clearFilters} className="px-8 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg">
                Clear all filters
              </button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {titles.map((title) => (
              <GridCard key={title.id} title={title} isHovered={hoveredCard === title.id} onHover={setHoveredCard} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {titles.map((title) => <ListCard key={title.id} title={title} />)}
          </div>
        )}
      </div>
    </main>
  );
}
