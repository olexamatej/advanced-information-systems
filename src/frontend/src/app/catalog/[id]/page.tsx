"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getTitleById,
  getReviewsByTitleId,
  getAverageRating,
  getTotalCopiesCount,
  getAvailableCopiesCount,
  isTitleAvailable,
  createReservation,
  cancelReservation,
  hasActiveReservation,
  getUserReservationForTitle,
  getReservationQueuePosition,
  getReservationExpiryDays,
  isReservationExpired,
  updateExpiredReservations,
  Book,
} from "@/lib/mockData";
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
import StarRating from "@/components/StarRating";
import ReviewCard from "@/components/ReviewCard";

const CURRENT_USER_ID = 1;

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
  titleData,
}: {
  title: string;
  genre: string;
  titleData: ReturnType<typeof getTitleById>;
}) {
  const genreStyle = getGenreStyle(genre as any);
  // Type assertion: all titles in mock data are Book or Magazine with type property
  const typedTitle = titleData as unknown as { type: "book" | "magazine" } | undefined;
  const isBook = typedTitle?.type === "book";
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
            {title}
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
  titleId: number;
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
}) {
  const [reservationState, setReservationState] = useState<{
    hasReservation: boolean;
    queuePosition: number;
    expiryDays: number;
    reservationId?: number;
  }>({ hasReservation: false, queuePosition: 0, expiryDays: 0 });
  const [isReserving, setIsReserving] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Check reservation status
  useEffect(() => {
    const existingReservation = getUserReservationForTitle(
      CURRENT_USER_ID,
      titleId
    );
    const isExpired = existingReservation
      ? isReservationExpired(existingReservation)
      : false;
    const hasReservation =
      hasActiveReservation(CURRENT_USER_ID, titleId) && !isExpired;
    const queuePosition = getReservationQueuePosition(titleId, CURRENT_USER_ID);
    const expiryDays =
      existingReservation && !isExpired
        ? getReservationExpiryDays(existingReservation)
        : 0;

    setReservationState({
      hasReservation,
      queuePosition,
      expiryDays,
      reservationId: existingReservation?.id,
    });
  }, [titleId]);

  const handleReserve = () => {
    setIsReserving(true);
    setTimeout(() => {
      const newReservation = createReservation(CURRENT_USER_ID, titleId);
      const queuePosition = getReservationQueuePosition(
        titleId,
        CURRENT_USER_ID
      );
      const expiryDays = getReservationExpiryDays(newReservation);

      setReservationState({
        hasReservation: true,
        queuePosition,
        expiryDays,
        reservationId: newReservation.id,
      });
      setIsReserving(false);
    }, 500);
  };

  const handleCancel = () => {
    if (!reservationState.reservationId) return;
    const success = cancelReservation(reservationState.reservationId);
    if (success) {
      setReservationState({
        hasReservation: false,
        queuePosition: 0,
        expiryDays: 0,
      });
      setShowCancelConfirm(false);
    }
  };

  const queuePosition = getReservationQueuePosition(titleId);

  if (!reservationState.hasReservation) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {isAvailable ? (
              <>
                <CheckCircle
                  className="w-5 h-5 text-[#8C9A84]"
                  strokeWidth={1.5}
                />
                <span className="text-[#8C9A84] font-medium">Available Now</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
                <span className="text-[#C27B66] font-medium">
                  All Copies Borrowed
                </span>
              </>
            )}
          </div>
          <p className="text-white/50 text-sm">
            {isAvailable
              ? `${availableCopies} of ${totalCopies} copies available`
              : `Join the queue • Position #${queuePosition}`}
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
          {isAvailable ? "Reserve Now" : `Join Queue #${queuePosition}`}
        </ActionButton>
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
            Reserved
          </span>
          <p className="text-white/50 text-sm mt-1">
            {reservationState.expiryDays > 0 ? (
              <>
                Expires in{" "}
                <strong className="text-white/70">
                  {reservationState.expiryDays} days
                </strong>
              </>
            ) : (
              <span className="text-[#C27B66]">Expires today</span>
            )}
            {reservationState.queuePosition > 1 && (
              <>
                {" "}
                • Queue position{" "}
                <strong className="text-white/70">
                  #{reservationState.queuePosition}
                </strong>
              </>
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
  );
}

// Metadata Section
function MetadataSection({
  title,
}: {
  title: ReturnType<typeof getTitleById>;
}) {
  if (!title) return null;
  // Type assertion: all titles have type property
  const typedTitle = title as unknown as { type: "book" | "magazine"; isbn?: string; issn?: string; pages: number; publicationDate: string };
  const isBook = typedTitle.type === "book";
  const identifier = isBook ? typedTitle.isbn ?? "N/A" : typedTitle.issn ?? "N/A";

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
          All copies are currently borrowed. Join the queue to be notified when
          one becomes available.
        </p>
      )}
    </section>
  );
}

// Reviews Section
function ReviewsSection({
  reviews,
  averageRating,
}: {
  reviews: ReturnType<typeof getReviewsByTitleId>;
  averageRating: number;
}) {
  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]">
          Reader Reviews
        </h2>
        {averageRating > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6E2DA] shadow-sm">
            <span className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#2D3A31]">
              {averageRating.toFixed(1)}
            </span>
            <StarRating rating={Math.round(averageRating)} size="sm" />
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review, index) => (
            <div key={review.id} className={index % 2 === 1 ? "md:translate-x-8" : ""}>
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#E6E2DA] border-dashed">
          <p className="text-[#A89F91]">
            No reviews yet. Be the first to review this work!
          </p>
        </div>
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
  const titleId = parseInt(params.id as string);

  useEffect(() => {
    updateExpiredReservations();
  }, []);

  const title = useMemo(() => getTitleById(titleId), [titleId]);
  const reviews = useMemo(() => getReviewsByTitleId(titleId), [titleId]);
  const averageRating = useMemo(() => getAverageRating(titleId), [titleId]);
  const totalCopies = useMemo(() => getTotalCopiesCount(titleId), [titleId]);
  const availableCopies = useMemo(
    () => getAvailableCopiesCount(titleId),
    [titleId]
  );
  const isAvailable = useMemo(() => isTitleAvailable(titleId), [titleId]);

  if (!title) {
    return <NotFound />;
  }

  const authorNames = title.authors
    .map((a) => `${a.name} ${a.surname}`)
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
                titleData={title}
              />
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <GenreBadge genre={title.genre} />
                {averageRating > 0 && (
                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
                    <StarRating rating={Math.round(averageRating)} size="sm" />
                    <span className="text-white/90 text-sm font-medium">
                      {averageRating.toFixed(1)} ({reviews.length} reviews)
                    </span>
                  </div>
                )}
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
            <ReviewsSection reviews={reviews} averageRating={averageRating} />
          </div>

          <div className="lg:col-span-1">
            <Sidebar genre={title.genre} />
          </div>
        </div>
      </div>
    </main>
  );
}
