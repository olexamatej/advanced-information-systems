"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Library,
  User,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import HeroBackground from "@/components/ui/HeroBackground";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { getPage } from "@/lib/api/features";
import TitleCoverArtwork from "@/components/ui/TitleCoverArtwork";

interface AuthorDto {
  id: string;
  name: string;
  surname: string;
}

interface TitleListItemDto {
  id: string;
  type: "Book" | "Magazine";
  titleName: string;
  publicationDate: string;
  pages: number;
  genre: string;
  description: string | null;
  coverImage?: string | null;
  authors: AuthorDto[];
  totalCopies: number;
  availableCopies: number;
  activeReservations: number;
}

export default function HomePage() {
  const [titles, setTitles] = useState<TitleListItemDto[]>([]);
  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [loadingTitles, setLoadingTitles] = useState(true);
  const [loadingAuthors, setLoadingAuthors] = useState(true);
  const [errorTitles, setErrorTitles] = useState<string | null>(null);
  const [errorAuthors, setErrorAuthors] = useState<string | null>(null);

  useEffect(() => {
    getPage<TitleListItemDto>(apiEndpoints.catalog.titles({ page: 1, pageSize: 8 }))
      .then((res) => setTitles(Array.isArray(res.items) ? res.items : []))
      .catch((err) => setErrorTitles(err.message || "Failed to load titles."))
      .finally(() => setLoadingTitles(false));

    getPage<AuthorDto>(apiEndpoints.authors.list({ page: 1, pageSize: 8 }))
      .then((res) => setAuthors(Array.isArray(res.items) ? res.items : []))
      .catch((err) => setErrorAuthors(err.message || "Failed to load authors."))
      .finally(() => setLoadingAuthors(false));
  }, []);

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      {/* Hero */}
      <div className="relative overflow-hidden bg-[#2D3A31]">
        <HeroBackground />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28 text-center">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl text-white mb-6">
            Library System
          </h1>
          <p className="text-white/60 max-w-2xl mx-auto text-lg mb-10">
            Discover our collection of books and periodicals, manage your
            account, and explore works by your favorite authors.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 border border-white/10"
            >
              <Library className="w-4 h-4" strokeWidth={1.5} />
              Browse Catalog
            </Link>
            <Link
              href="/account"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-white/10 transition-all duration-300 border border-white/10"
            >
              My Account
            </Link>
          </div>
        </div>
      </div>

      {/* Titles */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
              <BookOpen
                className="w-5 h-5 text-[#8C9A84]"
                strokeWidth={1.5}
              />
            </div>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]">
              Featured Titles
            </h2>
          </div>
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-sm text-[#A89F91] hover:text-[#2D3A31] transition-colors"
          >
            View all
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {loadingTitles ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
          </div>
        ) : errorTitles ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-3xl border border-[#E6E2DA]">
            <AlertCircle className="w-8 h-8 text-[#C27B66] mb-3" strokeWidth={1.5} />
            <p className="text-[#A89F91]">{errorTitles}</p>
          </div>
        ) : titles.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA] text-center">
            <p className="text-[#A89F91]">No titles available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {titles.map((t) => (
              <Link
                key={t.id}
                href={`/catalog/${encodeURIComponent(t.id)}`}
                className="group block overflow-hidden bg-white rounded-2xl border border-[#E6E2DA] hover:border-[#8C9A84]/50 transition-all duration-300"
              >
                <TitleCoverArtwork
                  title={t.titleName}
                  type={t.type.toLowerCase()}
                  genre={t.genre}
                  coverImage={t.coverImage}
                  className="h-52 w-full overflow-hidden"
                  fallbackContentClassName="text-6xl opacity-35"
                />
                <div className="p-6">
                  <h3 className="font-medium text-[#2D3A31] mb-1 line-clamp-2">
                    {t.titleName}
                  </h3>
                  {t.authors.length > 0 && (
                    <p className="text-sm text-[#A89F91]">
                      {t.authors
                        .map((a) => `${a.name} ${a.surname}`)
                        .join(", ")}
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#A89F91]">
                    <span className="px-2 py-1 rounded-full bg-[#F9F8F4] border border-[#E6E2DA]">
                      {t.type}
                    </span>
                    <span>{t.availableCopies} available</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Authors */}
      <div className="max-w-7xl mx-auto px-6 pb-12 lg:pb-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C27B66]/10 flex items-center justify-center">
              <User className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
            </div>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]">
              Authors
            </h2>
          </div>
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-sm text-[#A89F91] hover:text-[#2D3A31] transition-colors"
          >
            Browse catalog
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {loadingAuthors ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
          </div>
        ) : errorAuthors ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-3xl border border-[#E6E2DA]">
            <AlertCircle className="w-8 h-8 text-[#C27B66] mb-3" strokeWidth={1.5} />
            <p className="text-[#A89F91]">{errorAuthors}</p>
          </div>
        ) : authors.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA] text-center">
            <p className="text-[#A89F91]">No authors available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {authors.map((a) => (
              <div
                key={a.id}
                className="group block bg-white rounded-2xl border border-[#E6E2DA] p-6 hover:border-[#C27B66]/50 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-[#DCCFC2]/30 flex items-center justify-center mb-4 group-hover:bg-[#C27B66]/10 transition-colors">
                  <User
                    className="w-6 h-6 text-[#A89F91] group-hover:text-[#C27B66]"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-medium text-[#2D3A31]">
                  {a.name} {a.surname}
                </h3>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
