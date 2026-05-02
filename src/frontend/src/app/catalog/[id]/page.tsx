"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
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
import { getGenreStyle, svgPatterns } from "@/lib/theme";
import GenreBadge from "@/components/ui/GenreBadge";
import TypeBadge from "@/components/ui/TypeBadge";
import AvailabilityBadge from "@/components/ui/AvailabilityBadge";
import AvailabilityBar from "@/components/ui/AvailabilityBar";
import InfoCard from "@/components/ui/InfoCard";
import HeroBackground from "@/components/ui/HeroBackground";
import ActionButton from "@/components/ui/ActionButton";
import { api, ApiError } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { TitleDetail, TitleAvailability, ReservationList } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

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
function CoverImage({ title }: { title: TitleDetail }) {
  const genreStyle = getGenreStyle(title.genre);
  const isBook = title.type === "Book";
  const type = isBook ? "book" : "magazine";

  return (
    <div className="relative">
      <div
        className={`absolute -inset-4 bg-gradient-to-br ${genreStyle.gradient} rounded-[3rem] opacity-20 blur-2xl`}
      />
      <div
        className={`relative aspect-[3/4] rounded-[2rem] overflow-hidden bg-gradient-to-br ${genreStyle.gradient} shadow-2xl`}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: svgPatterns.dots }}
        />

        <div className="absolute top-6 left-6">
          <TypeBadge type={type} variant="glass" />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white">
          <div className="text-7xl lg:text-8xl mb-4 opacity-40">
            {isBook ? "📚" : "📰"}
          </div>
          <h2 className="font-[family-name:var(--font-heading)] text-xl lg:text-2xl font-semibold leading-tight">
            {title.titleName}
          </h2>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/30 to-transparent" />
      </div>
    </div>
  );
}

// Reservation Panel Component
function ReservationPanel({
  titleId,
  isAvailable,
  availableCopies,
  totalCopies,
}: {
  titleId: string;
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
}) {
  const { user } = useAuth();
  const [existingReservation, setExistingReservation] = useState<ReservationList | null>(null);
  const [isReserving, setIsReserving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    libraryApi.account
      .reservations({ state: "Active" })
      .then((reservations) => {
        const match = reservations.find((r) => r.titleId === titleId);
        setExistingReservation(match ?? null);
      })
      .catch(() => {});
  }, [titleId, user]);

  const handleReserve = async () => {
    setIsReserving(true);
    setError(null);
    try {
      const newReservation = await api.post<ReservationList>(
        apiEndpoints.reservations.create,
        { titleId }
      );
      setExistingReservation(newReservation);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors[0] ?? "Failed to create reservation.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsReserving(false);
    }
  };

  const handleCancel = async () => {
    if (!existingReservation) return;
    try {
      await api.post(apiEndpoints.reservations.cancel(existingReservation.id));
      setExistingReservation(null);
      setShowCancelConfirm(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors[0] ?? "Failed to cancel reservation.");
      } else {
        setError("An unexpected error occurred.");
      }
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {isAvailable ? (
              <>
                <CheckCircle className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                <span className="text-[#8C9A84] font-medium">Available Now</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
                <span className="text-[#C27B66] font-medium">All Copies Borrowed</span>
              </>
            )}
          </div>
          <p className="text-white/50 text-sm">
            {isAvailable
              ? `${availableCopies} of ${totalCopies} copies available`
              : "Sign in to join the queue"}
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-white/20 transition-all duration-300 min-w-[200px]"
        >
          Sign In to Reserve
        </Link>
      </div>
    );
  }

  if (existingReservation) {
    const expiryDays = existingReservation.expiryDate
      ? Math.ceil(
          (new Date(existingReservation.expiryDate).getTime() - Date.now()) / 86400000
        )
      : null;

    return (
      <div className="flex flex-col gap-4">
        {error && (
          <div className="px-4 py-3 rounded-xl bg-[#C27B66]/10 text-[#C27B66] text-sm">
            {error}
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#8C9A84]/20 flex items-center justify-center flex-shrink-0">
              <Bookmark className="w-6 h-6 text-[#8C9A84]" strokeWidth={1.5} />
            </div>
            <div>
              <span className="text-[#8C9A84] font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
                Reserved
              </span>
              <p className="text-white/50 text-sm mt-1">
                {expiryDays !== null && expiryDays > 0 ? (
                  <>
                    Expires in{" "}
                    <strong className="text-white/70">{expiryDays} days</strong>
                  </>
                ) : expiryDays === 0 ? (
                  <span className="text-[#C27B66]">Expires today</span>
                ) : (
                  "Reservation active"
                )}
              </p>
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
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="px-4 py-3 rounded-xl bg-[#C27B66]/10 text-[#C27B66] text-sm">
          {error}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {isAvailable ? (
              <>
                <CheckCircle className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                <span className="text-[#8C9A84] font-medium">Available Now</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
                <span className="text-[#C27B66] font-medium">All Copies Borrowed</span>
              </>
            )}
          </div>
          <p className="text-white/50 text-sm">
            {isAvailable
              ? `${availableCopies} of ${totalCopies} copies available`
              : "Join the queue to be notified"}
          </p>
        </div>

        <ActionButton
          onClick={handleReserve}
          disabled={isReserving}
          loading={isReserving}
          variant={isAvailable ? "secondary" : "danger"}
          size="lg"
          className="min-w-[200px]"
        >
          {isAvailable ? "Reserve Now" : "Join Queue"}
        </ActionButton>
      </div>
    </div>
  );
}

// Metadata Section
function MetadataSection({ title }: { title: TitleDetail }) {
  const isBook = title.type === "Book";
  const identifier = isBook ? (title.isbn ?? "N/A") : (title.issn ?? "N/A");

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
  const genreStyle = getGenreStyle(genre);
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
          All copies are currently borrowed. Join the queue to be notified when
          one becomes available.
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
            <ArrowLeft className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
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
          About {genre}
        </h3>
        <p className="text-white/60 text-sm leading-relaxed">
          Explore more works in the {genre.toLowerCase()} genre. Our collection
          features carefully curated titles that represent the finest in this
          category.
        </p>
        <Link
          href={`/catalog?genre=${encodeURIComponent(genre)}`}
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

  const [title, setTitle] = useState<TitleDetail | null>(null);
  const [availability, setAvailability] = useState<TitleAvailability | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [titleData, availData] = await Promise.all([
          api.get<TitleDetail>(apiEndpoints.catalog.title(titleId)),
          api.get<TitleAvailability>(apiEndpoints.catalog.titleAvailability(titleId)),
        ]);
        setTitle(titleData);
        setAvailability(availData);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [titleId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <p className="text-[#A89F91]">Loading…</p>
      </main>
    );
  }

  if (notFound || !title) {
    return <NotFound />;
  }

  const authorNames = title.authors.map((a) => `${a.name} ${a.surname}`).join(", ");
  const availableCopies = availability?.availableCopies ?? title.availableCopies;
  const totalCopies = availability?.totalCopies ?? title.totalCopies;
  const isAvailable = availableCopies > 0;

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <BackNav />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-[#2D3A31]">
        <HeroBackground />

        <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <CoverImage title={title} />
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <GenreBadge genre={title.genre} />
              </div>

              <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl text-white mb-4 leading-tight">
                {title.titleName}
              </h1>

              <div className="flex items-center gap-2 text-white/70 mb-8">
                <User className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-lg">{authorNames}</span>
              </div>

              {title.description && (
                <p className="text-white/60 text-lg leading-relaxed mb-10 max-w-2xl">
                  {title.description}
                </p>
              )}

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8">
                <ReservationPanel
                  titleId={titleId}
                  isAvailable={isAvailable}
                  availableCopies={availableCopies}
                  totalCopies={totalCopies}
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
              isAvailable={isAvailable}
              availableCopies={availableCopies}
              totalCopies={totalCopies}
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
