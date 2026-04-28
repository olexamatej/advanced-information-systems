"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiGet, apiPost } from "@/lib/api/fetch";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  FileText,
  User,
  CheckCircle,
  Clock,
  Hash,
  AlertCircle,
  Bookmark,
  ChevronRight,
} from "lucide-react";
import { getGenreStyle } from "@/lib/theme";
import { svgPatterns } from "@/lib/theme";
import GenreBadge from "@/components/ui/GenreBadge";
import TypeBadge from "@/components/ui/TypeBadge";
import AvailabilityBadge from "@/components/ui/AvailabilityBadge";
import AvailabilityBar from "@/components/ui/AvailabilityBar";
import InfoCard from "@/components/ui/InfoCard";
import HeroBackground from "@/components/ui/HeroBackground";
import ActionButton from "@/components/ui/ActionButton";
import TitleCoverArtwork from "@/components/ui/TitleCoverArtwork";

// Back Navigation Component
function BackNav() {
  return (
    <div className="bg-[#2D3A31]">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors duration-300 group"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1"
            strokeWidth={1.5}
          />
          <span className="text-sm tracking-wider uppercase">
            Back to{" "}
            <em className="not-italic text-[#8C9A84]">Collection</em>
          </span>
        </Link>
      </div>
    </div>
  );
}

// Cover Image Component
function CoverImage({
  title,
  genre,
  type,
  coverImage,
}: {
  title: string;
  genre: string;
  type: "book" | "magazine";
  coverImage?: string | null;
}) {
  const genreStyle = getGenreStyle(genre as any);

  return (
    <div className="relative">
      <div
        className={`absolute -inset-4 bg-gradient-to-br ${genreStyle.gradient} rounded-[3rem] opacity-20 blur-2xl`}
      />
      <TitleCoverArtwork
        title={title}
        type={type}
        genre={genre}
        coverImage={coverImage}
        className="relative aspect-[3/4] rounded-[2rem] overflow-hidden shadow-2xl"
        fallbackContentClassName="text-7xl lg:text-8xl mb-4 opacity-40"
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: svgPatterns.dots }}
        />

        <div className="absolute top-6 left-6">
          <TypeBadge type={type} variant="glass" />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white">
          <h2 className="font-[family-name:var(--font-heading)] text-xl lg:text-2xl font-semibold leading-tight">
            {title}
          </h2>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/30 to-transparent" />
      </TitleCoverArtwork>
    </div>
  );
}

// Reservation Panel Component
function ReservationPanel({
  titleId,
  availability,
  onReservationChange,
}: {
  titleId: string;
  availability: {
    availableCopies: number;
    totalCopies: number;
  } | null;
  onReservationChange: () => Promise<void>;
}) {
  const [reservation, setReservation] = useState<{
    id: string;
    queuePosition: number;
    expiryDays?: number;
  } | null>(null);
  const [isReserving, setIsReserving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check reservation status
  const loadReservation = async () => {
    try {
      const data = await apiGet<any[]>(
        "/api/account/reservations?state=Active"
      );
      const items = Array.isArray(data) ? data : [];
      const existing = items.find((r: any) => r.titleId === titleId);
      if (existing) {
        setReservation({
          id: existing.id,
          queuePosition: existing.queuePosition ?? 0,
        });
      } else {
        setReservation(null);
      }
    } catch {
      // silently ignore reservation load errors
    }
  };

  useEffect(() => {
    loadReservation();
  }, [titleId]);

  const handleReserve = async () => {
    setIsReserving(true);
    setError(null);
    try {
      const newReservation = await apiPost<any>("/api/reservations", {
        titleId,
      });
      setReservation({
        id: newReservation.id,
        queuePosition: newReservation.queuePosition ?? 0,
      });
      await onReservationChange();
    } catch (e: any) {
      setError(e.message || "Failed to create reservation");
    } finally {
      setIsReserving(false);
    }
  };

  const handleCancel = async () => {
    if (!reservation?.id) return;
    try {
      await apiPost(`/api/reservations/${reservation.id}/cancel`);
      setReservation(null);
      setShowCancelConfirm(false);
      await onReservationChange();
    } catch (e: any) {
      setError(e.message || "Failed to cancel reservation");
    }
  };

  const isAvailable = (availability?.availableCopies ?? 0) > 0;
  const availableCopies = availability?.availableCopies ?? 0;
  const totalCopies = availability?.totalCopies ?? 0;

  if (!reservation) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
          <div className="flex items-center gap-2 mb-2">
            {isAvailable ? (
              <>
                <CheckCircle
                  className="w-5 h-5 text-[#8C9A84]"
                  strokeWidth={1.5}
                />
                <span className="text-[#8C9A84] font-medium">Available For Reservation</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
                <span className="text-[#C27B66] font-medium">
                  No Copies Available Right Now
                </span>
              </>
            )}
          </div>
          <p className="text-white/50 text-sm">
            {isAvailable
              ? `${availableCopies} of ${totalCopies} copies are currently free for reservation`
              : `Reservations open only while at least one copy is free and not already reserved`}
          </p>
          {error && <p className="text-[#C27B66] text-sm mt-2">{error}</p>}
          </div>

          <ActionButton
            onClick={handleReserve}
            disabled={isReserving || !isAvailable}
            loading={isReserving}
            variant={isAvailable ? "secondary" : "outline"}
            size="lg"
            className="min-w-[200px]"
          >
            Place Reservation
          </ActionButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-[#8C9A84]/20 flex items-center justify-center flex-shrink-0">
          <Bookmark
            className="w-6 h-6 text-[#8C9A84]"
            strokeWidth={1.5}
          />
        </div>
        <div>
          <span className="text-[#8C9A84] font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
            Reservation Active
          </span>
          <p className="text-white/50 text-sm mt-1">
            {reservation.queuePosition > 1 ? (
              <>
                Reservation order{" "}
                <strong className="text-white/70">
                  #{reservation.queuePosition}
                </strong>
              </>
            ) : (
              <span>Your reservation is active</span>
            )}
          </p>
          {error && <p className="text-[#C27B66] text-sm mt-2">{error}</p>}
        </div>
      </div>

      {!showCancelConfirm ? (
        <ActionButton
          onClick={() => setShowCancelConfirm(true)}
          variant="outline"
          size="md"
        >
          Cancel Reservation
        </ActionButton>
      ) : (
        <div className="flex items-center gap-3">
          <ActionButton onClick={handleCancel} variant="danger" size="md">
            Confirm
          </ActionButton>
          <ActionButton
            onClick={() => setShowCancelConfirm(false)}
            variant="outline"
            size="md"
          >
            Keep
          </ActionButton>
        </div>
      )}
    </div>
  );
}

// Metadata Section
function MetadataSection({
  title,
}: {
  title: {
    type: "book" | "magazine";
    isbn?: string;
    issn?: string;
    pages: number;
    publicationDate: string;
  } | null;
}) {
  if (!title) return null;
  const isBook = title.type === "book";
  const identifier = isBook ? title.isbn ?? "N/A" : title.issn ?? "N/A";

  return (
    <section>
      <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31] mb-6">
        Publication Details
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <InfoCard icon={Hash} label={isBook ? "ISBN" : "ISSN"} value={identifier} />
        <InfoCard icon={FileText} label="Pages" value={title.pages} />
        <InfoCard
          icon={Calendar}
          label="Published"
          value={new Date(title.publicationDate).getFullYear()}
        />
        <InfoCard
          icon={BookOpen}
          label="Format"
          value={isBook ? "Book" : "Periodical"}
        />
      </div>
    </section>
  );
}

// Availability Section
function AvailabilitySection({
  isAvailable,
  availableCopies,
  totalCopies,
  genre,
}: {
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
  genre: string;
}) {
  const genreStyle = getGenreStyle(genre as any);
  const percentage =
    totalCopies > 0 ? Math.round((availableCopies / totalCopies) * 100) : 0;

  return (
    <section
      className={`rounded-3xl p-8 ${genreStyle.lightBg} border ${genreStyle.border}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31]">
          Availability
        </h3>
        <AvailabilityBadge
          isAvailable={isAvailable}
          availableCount={availableCopies}
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-[#2D3A31]">
          <strong className="text-2xl font-[family-name:var(--font-heading)]">
            {availableCopies}
          </strong>
          <span className="text-[#A89F91]"> / {totalCopies} copies available</span>
        </span>
        <span className="text-sm text-[#A89F91]">{percentage}% available</span>
      </div>

      <AvailabilityBar
        available={availableCopies}
        total={totalCopies}
        showLabel={false}
      />

      {!isAvailable && (
        <p className="mt-4 text-sm text-[#A89F91] flex items-center gap-2">
          <Clock className="w-4 h-4" strokeWidth={1.5} />
          No copy is currently free for a new reservation.
        </p>
      )}
    </section>
  );
}

// Sidebar Component
function Sidebar({ genre }: { genre: string }) {
  return (
    <div className="sticky top-24 space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-[#E6E2DA] shadow-sm">
        <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] mb-4">
          Quick Actions
        </h3>
        <div className="space-y-3">
          <Link
            href="/catalog"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#F9F8F4] text-[#2D3A31] hover:bg-[#E6E2DA] transition-colors duration-300 group"
          >
            <ArrowLeft
              className="w-5 h-5 text-[#8C9A84]"
              strokeWidth={1.5}
            />
            <span className="text-sm font-medium">Browse Collection</span>
            <ChevronRight
              className="w-4 h-4 ml-auto text-[#A89F91] transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>

          <Link
            href="/account"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#F9F8F4] text-[#2D3A31] hover:bg-[#E6E2DA] transition-colors duration-300 group"
          >
            <Bookmark className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
            <span className="text-sm font-medium">My Reservations</span>
            <ChevronRight
              className="w-4 h-4 ml-auto text-[#A89F91] transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#2D3A31] to-[#1A251E] rounded-3xl p-6 text-white">
        <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold mb-3">
          About {genre || "this"}
        </h3>
        <p className="text-white/60 text-sm leading-relaxed">
          Explore more works in the {(genre || "this").toLowerCase()} genre. Our collection
          features carefully curated titles that represent the finest in this
          category.
        </p>
        <Link
          href={genre ? `/catalog?genre=${encodeURIComponent(genre)}` : "/catalog"}
          className="inline-flex items-center gap-2 mt-4 text-[#8C9A84] text-sm font-medium hover:text-white transition-colors duration-300 group"
        >
          View similar works
          <ChevronRight
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        </Link>
      </div>
    </div>
  );
}

// Not Found State
function NotFound() {
  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#DCCFC2]/50 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-[#A89F91]" strokeWidth={1.5} />
        </div>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31] mb-3">
          Work Not Found
        </h1>
        <p className="text-[#A89F91] mb-8">
          The item you&apos;re looking for doesn&apos;t exist in our collection.
        </p>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Return to Collection
        </Link>
      </div>
    </main>
  );
}

// Main Page Component
export default function BookDetailPage() {
  const params = useParams();
  const titleId = params.id as string;

  const [title, setTitle] = useState<any>(null);
  const [availability, setAvailability] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTitleDetail = async (showLoader = false) => {
    if (!titleId) {
      return;
    }

    if (showLoader) {
      setLoading(true);
    }

    setError(null);

    try {
      const [titleData, availabilityData] = await Promise.all([
        apiGet<any>(`/api/catalog/titles/${titleId}`),
        apiGet<any>(`/api/catalog/titles/${titleId}/availability`),
      ]);

      setTitle({
        ...titleData,
        title: titleData.titleName,
        type: (titleData.type || "").toLowerCase() as "book" | "magazine",
      });
      setAvailability(availabilityData);
    } catch {
      setError("Failed to load title details");
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    void loadTitleDetail(true);
  }, [titleId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#E6E2DA] border-t-[#8C9A84] rounded-full animate-spin" />
      </main>
    );
  }

  if (error || !title) {
    return <NotFound />;
  }

  const authorNames = title.authors
    .map((a: any) => `${a.name} ${a.surname}`)
    .join(", ");

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <BackNav />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-[#2D3A31]">
        <HeroBackground />

        <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <CoverImage
                title={title.title}
                genre={title.genre}
                type={title.type}
                coverImage={title.coverImage}
              />
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <GenreBadge genre={title.genre as any} />
              </div>

              <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl text-white mb-4 leading-tight">
                {title.title}
              </h1>

              <div className="flex items-center gap-2 text-white/70 mb-8">
                <User className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-lg">{authorNames}</span>
              </div>

              <p className="text-white/60 text-lg leading-relaxed mb-10 max-w-2xl">
                {title.description}
              </p>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8">
                <ReservationPanel
                  titleId={titleId}
                  availability={availability}
                  onReservationChange={() => loadTitleDetail(false)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-3 gap-12 lg:gap-16">
          <div className="lg:col-span-2 space-y-12">
            <MetadataSection title={title} />
            <AvailabilitySection
              isAvailable={(availability?.availableCopies ?? 0) > 0}
              availableCopies={availability?.availableCopies ?? 0}
              totalCopies={availability?.totalCopies ?? 0}
              genre={title.genre}
            />
          </div>

          <div className="lg:col-span-1">
            <Sidebar genre={title.genre} />
          </div>
        </div>
      </div>
    </main>
  );
}
