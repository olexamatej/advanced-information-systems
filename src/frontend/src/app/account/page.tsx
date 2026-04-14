"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  getUserById,
  getBorrowedCopiesByUser,
  getActiveReservationsByUserId,
  getTitleById,
  getReservationQueuePosition,
  getReservationExpiryDays,
  updateExpiredReservations,
  cancelReservation,
  mockFines,
  BorrowState,
} from "@/lib/mockData";
import {
  BookOpen,
  Calendar,
  Clock,
  AlertCircle,
  Bookmark,
  ChevronRight,
  AlertTriangle,
  DollarSign,
  Library,
  CheckCircle,
} from "lucide-react";
import { getGenreGradient } from "@/lib/theme";
import HeroBackground from "@/components/ui/HeroBackground";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import TitleThumbnail from "@/components/ui/TitleThumbnail";
import TitleMeta from "@/components/ui/TitleMeta";
import ActionButton from "@/components/ui/ActionButton";

const CURRENT_USER_ID = 1;

// Hero Stats Component
function HeroStats({
  reservations,
  borrowed,
  fines,
}: {
  reservations: number;
  borrowed: number;
  fines: number;
}) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="px-6 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#8C9A84]/20 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-2xl font-[family-name:var(--font-heading)] font-bold text-white">
              {reservations}
            </p>
            <p className="text-xs text-white/50 tracking-wider uppercase">
              Reservations
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#C27B66]/20 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-2xl font-[family-name:var(--font-heading)] font-bold text-white">
              {borrowed}
            </p>
            <p className="text-xs text-white/50 tracking-wider uppercase">
              Borrowed
            </p>
          </div>
        </div>
      </div>

      {fines > 0 && (
        <div className="px-6 py-4 bg-[#C27B66]/10 backdrop-blur-sm border border-[#C27B66]/30 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C27B66]/20 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#C27B66]">
                ${fines.toFixed(2)}
              </p>
              <p className="text-xs text-[#C27B66]/70 tracking-wider uppercase">
                Outstanding
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reservation Card Component
function ReservationCard({
  reservation,
  onCancel,
  isCancelling,
}: {
  reservation: ReturnType<typeof getActiveReservationsByUserId>[0];
  onCancel: (id: number) => void;
  isCancelling: boolean;
}) {
  const title = getTitleById(reservation.titleId);
  if (!title) return null;

  const queuePosition = getReservationQueuePosition(title.id, CURRENT_USER_ID);
  const expiryDays = getReservationExpiryDays(reservation);

  return (
    <div className="group bg-white rounded-3xl border border-[#E6E2DA] overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="flex">
        <Link
          href={`/catalog/${title.id}`}
          className={`w-24 sm:w-32 flex-shrink-0 bg-gradient-to-br ${getGenreGradient(
            title.genre
          )} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
        >
          <span className="text-4xl opacity-50">
            {"isbn" in title ? "📚" : "📰"}
          </span>
        </Link>

        <div className="flex-1 p-4 sm:p-5 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <StatusBadge
              state={reservation.state}
              type="reservation"
              daysRemaining={expiryDays}
            />
            {queuePosition > 1 && (
              <span className="text-xs text-[#A89F91]">
                #{queuePosition} in queue
              </span>
            )}
          </div>

          <Link href={`/catalog/${title.id}`}>
            <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31] line-clamp-1 mb-1 group-hover:text-[#8C9A84] transition-colors duration-300">
              {title.title}
            </h3>
          </Link>

          <p className="text-xs text-[#A89F91] mb-3">
            {title.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
          </p>

          <div className="flex items-center gap-4 text-xs text-[#A89F91]">
            {expiryDays > 0 ? (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                Expires in {expiryDays} days
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[#C27B66]">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                Expires today
              </span>
            )}
          </div>

          <button
            onClick={() => onCancel(reservation.id)}
            disabled={isCancelling}
            className="mt-4 w-full py-2 rounded-full border border-[#E6E2DA] text-[#A89F91] text-xs font-medium hover:border-[#C27B66] hover:text-[#C27B66] transition-colors duration-300 disabled:opacity-50"
          >
            {isCancelling ? "Cancelling..." : "Cancel Reservation"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Borrow Card Component
function BorrowCard({
  borrow,
  title,
}: {
  borrow: {
    id: number;
    userId: number;
    copyEvidenceIdentifier: string;
    borrowTimeStamp: string;
    borrowState: BorrowState;
    returnState: string | null;
    dueDate: string;
  };
  title: ReturnType<typeof getTitleById>;
}) {
  if (!title) return null;

  const isOverdue = new Date(borrow.dueDate) < new Date();
  const daysRemaining = Math.ceil(
    (new Date(borrow.dueDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <div
      className={`bg-white rounded-3xl border overflow-hidden transition-all duration-300 hover:shadow-lg ${
        isOverdue ? "border-[#C27B66]" : "border-[#E6E2DA]"
      }`}
    >
      <div className="flex">
        <Link
          href={`/catalog/${title.id}`}
          className={`w-24 sm:w-32 flex-shrink-0 bg-gradient-to-br ${getGenreGradient(
            title.genre
          )} flex items-center justify-center`}
        >
          <span className="text-4xl opacity-50">
            {"isbn" in title ? "📚" : "📰"}
          </span>
        </Link>

        <div className="flex-1 p-4 sm:p-5 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge
                  state={borrow.borrowState}
                  type="borrow"
                  daysRemaining={daysRemaining}
                />
              </div>

              <Link href={`/catalog/${title.id}`}>
                <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31] mb-1 hover:text-[#8C9A84] transition-colors duration-300">
                  {title.title}
                </h3>
              </Link>

              <p className="text-xs text-[#A89F91] mb-3">
                {title.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#A89F91]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Borrowed {new Date(borrow.borrowTimeStamp).toLocaleDateString()}
                </span>
                <span
                  className={`flex items-center gap-1.5 ${
                    isOverdue ? "text-[#C27B66] font-medium" : ""
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {isOverdue
                    ? `${Math.abs(daysRemaining)} days overdue`
                    : `Due ${new Date(borrow.dueDate).toLocaleDateString()}`}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-center justify-center">
              <div
                className={`w-16 h-16 rounded-full border-2 flex items-center justify-center ${
                  isOverdue
                    ? "border-[#C27B66]"
                    : daysRemaining <= 3
                    ? "border-[#C27B66]/50"
                    : "border-[#8C9A84]/50"
                }`}
              >
                <span
                  className={`text-lg font-bold ${
                    isOverdue ? "text-[#C27B66]" : "text-[#2D3A31]"
                  }`}
                >
                  {Math.abs(daysRemaining)}
                </span>
              </div>
              <span className="text-xs text-[#A89F91] mt-1">days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Reservations Section
function ReservationsSection({
  reservations,
  onCancel,
  cancellingId,
}: {
  reservations: ReturnType<typeof getActiveReservationsByUserId>;
  onCancel: (id: number) => void;
  cancellingId: number | null;
}) {
  return (
    <section>
      <SectionHeader
        title="My Reservations"
        icon={Bookmark}
        action={
          <Link
            href="/catalog"
            className="text-sm text-[#8C9A84] hover:text-[#2D3A31] font-medium transition-colors duration-300 flex items-center gap-1"
          >
            Browse Collection
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        }
      />

      {reservations.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Active Reservations"
          description="When you reserve a book or periodical, it will appear here with your queue position and expiry information."
          action={
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300"
            >
              <Library className="w-4 h-4" strokeWidth={1.5} />
              Browse Collection
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
              onCancel={onCancel}
              isCancelling={cancellingId === reservation.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// Borrows Section
function BorrowsSection({
  borrowedItems,
}: {
  borrowedItems: ReturnType<typeof getBorrowedCopiesByUser>;
}) {
  return (
    <section>
      <SectionHeader
        title="Active Borrows"
        icon={BookOpen}
        iconColor="orange"
      />

      {borrowedItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
          <p className="text-[#A89F91]">No books currently borrowed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {borrowedItems.map(({ borrow, title }) => (
            <BorrowCard key={borrow.id} borrow={borrow} title={title} />
          ))}
        </div>
      )}
    </section>
  );
}

// Fines Section
function FinesSection({ fines }: { fines: typeof mockFines }) {
  const unpaidFines = fines.filter((f) => !f.paid);
  const totalAmount = unpaidFines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <section>
      <SectionHeader
        title="Outstanding Fines"
        icon={DollarSign}
        iconColor="orange"
      />

      {unpaidFines.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
              <CheckCircle
                className="w-5 h-5 text-[#8C9A84]"
                strokeWidth={1.5}
              />
            </div>
            <div>
              <p className="font-medium text-[#2D3A31]">No Unpaid Fines</p>
              <p className="text-sm text-[#A89F91]">
                Your account is in good standing.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {unpaidFines.map((fine) => (
            <div
              key={fine.id}
              className="bg-[#C27B66]/5 rounded-3xl p-6 border border-[#C27B66]/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">
                      {fine.fineType}
                    </span>
                  </div>
                  {fine.description && (
                    <p className="text-sm text-[#A89F91] mb-2">
                      {fine.description}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#C27B66]">
                    ${fine.amount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}

          <div className="bg-[#2D3A31] rounded-3xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Total Outstanding</p>
                <p className="text-3xl font-[family-name:var(--font-heading)] font-bold">
                  ${totalAmount.toFixed(2)}
                </p>
              </div>
              <ActionButton variant="secondary" size="md">
                Pay Now
              </ActionButton>
            </div>
          </div>
        </div>
      )}
    </section>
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
          Account Not Found
        </h1>
        <p className="text-[#A89F91]">Please sign in to view your account.</p>
      </div>
    </main>
  );
}

// Main Page Component
export default function AccountPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    const updated = updateExpiredReservations();
    if (updated) {
      setRefreshKey((prev) => prev + 1);
    }
  }, []);

  const user = useMemo(() => getUserById(CURRENT_USER_ID), []);
  const borrowedItems = useMemo(
    () => getBorrowedCopiesByUser(CURRENT_USER_ID),
    [refreshKey]
  );
  const reservations = useMemo(
    () => getActiveReservationsByUserId(CURRENT_USER_ID),
    [refreshKey]
  );

  const userFines = useMemo(() => {
    return mockFines.filter((f) => {
      const borrow = borrowedItems.find((b) => b.borrow.id === f.borrowId);
      return borrow !== undefined || f.paid === false;
    });
  }, [borrowedItems]);

  const unpaidFines = useMemo(
    () => userFines.filter((f) => !f.paid),
    [userFines]
  );

  const handleCancelReservation = (reservationId: number) => {
    setCancellingId(reservationId);
    setTimeout(() => {
      cancelReservation(reservationId);
      setCancellingId(null);
      setRefreshKey((prev) => prev + 1);
    }, 300);
  };

  if (!user) {
    return <NotFound />;
  }

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      {/* Hero */}
      <div className="relative overflow-hidden bg-[#2D3A31]">
        <HeroBackground />

        <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="text-[#8C9A84] text-sm tracking-widest uppercase mb-2">
                Welcome back
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl text-white mb-2">
                {user.name} {user.surname}
              </h1>
              <p className="text-white/50">{user.email}</p>
            </div>

            <HeroStats
              reservations={reservations.length}
              borrowed={borrowedItems.length}
              fines={unpaidFines.reduce((sum, f) => sum + f.amount, 0)}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="space-y-12">
          <ReservationsSection
            reservations={reservations}
            onCancel={handleCancelReservation}
            cancellingId={cancellingId}
          />
          <BorrowsSection borrowedItems={borrowedItems} />
          <FinesSection fines={userFines} />
        </div>
      </div>
    </main>
  );
}
