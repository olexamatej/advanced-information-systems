"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Clock,
  AlertCircle,
  Bookmark,
  ChevronRight,
  DollarSign,
  Library,
  CheckCircle,
} from "lucide-react";
import HeroBackground from "@/components/ui/HeroBackground";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import ActionButton from "@/components/ui/ActionButton";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { AccountSummary, BorrowList, ReservationList, FineList } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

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

function ReservationCard({
  reservation,
  onCancel,
  isCancelling,
}: {
  reservation: ReservationList;
  onCancel: (id: string) => void;
  isCancelling: boolean;
}) {
  const expiryDays =
    reservation.expiryDate !== null
      ? Math.ceil((new Date(reservation.expiryDate).getTime() - Date.now()) / 86400000)
      : undefined;

  return (
    <div className="group bg-white rounded-3xl border border-[#E6E2DA] overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="flex">
        <Link
          href={`/catalog/${reservation.titleId}`}
          className="w-24 sm:w-32 flex-shrink-0 bg-gradient-to-br from-[#8C9A84] to-[#2D3A31] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
        >
          <span className="text-4xl opacity-50">📚</span>
        </Link>

        <div className="flex-1 p-4 sm:p-5 min-w-0">
          <div className="mb-2">
            <StatusBadge
              state={reservation.state}
              type="reservation"
              daysRemaining={expiryDays}
            />
          </div>

          <Link href={`/catalog/${reservation.titleId}`}>
            <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31] line-clamp-1 mb-1 hover:text-[#8C9A84] transition-colors duration-300">
              {reservation.titleName ?? "Unknown Title"}
            </h3>
          </Link>

          <div className="flex items-center gap-4 text-xs text-[#A89F91] mt-2">
            {expiryDays !== undefined && expiryDays > 0 ? (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                Expires in {expiryDays} days
              </span>
            ) : expiryDays === 0 ? (
              <span className="flex items-center gap-1.5 text-[#C27B66]">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                Expires today
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                {new Date(reservation.reservationTimeStamp).toLocaleDateString()}
              </span>
            )}
          </div>

          <button
            onClick={() => onCancel(reservation.id)}
            disabled={isCancelling}
            className="mt-4 w-full py-2 rounded-full border border-[#E6E2DA] text-[#A89F91] text-xs font-medium hover:border-[#C27B66] hover:text-[#C27B66] transition-colors duration-300 disabled:opacity-50"
          >
            {isCancelling ? "Cancelling…" : "Cancel Reservation"}
          </button>
        </div>
      </div>
    </div>
  );
}

function BorrowCard({ borrow }: { borrow: BorrowList }) {
  const isOverdue =
    borrow.borrowState === "Overdue" || new Date(borrow.dueDate) < new Date();
  const daysRemaining = Math.ceil(
    (new Date(borrow.dueDate).getTime() - Date.now()) / 86400000
  );

  return (
    <div
      className={`bg-white rounded-3xl border overflow-hidden transition-all duration-300 hover:shadow-lg ${
        isOverdue ? "border-[#C27B66]" : "border-[#E6E2DA]"
      }`}
    >
      <div className="flex">
        <div className="w-24 sm:w-32 flex-shrink-0 bg-gradient-to-br from-[#8C9A84] to-[#2D3A31] flex items-center justify-center">
          <span className="text-4xl opacity-50">📚</span>
        </div>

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

              <p className="text-xs text-[#A89F91] mb-1 font-mono truncate">
                Copy {borrow.physicalCopyId.slice(0, 8)}…
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#A89F91] mt-2">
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

export default function AccountPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [borrows, setBorrows] = useState<BorrowList[]>([]);
  const [reservations, setReservations] = useState<ReservationList[]>([]);
  const [fines, setFines] = useState<FineList[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingFines, setPayingFines] = useState(false);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [summaryData, borrowsData, reservationsData, finesData] = await Promise.all([
        api.get<AccountSummary>(apiEndpoints.account.summary),
        api.get<BorrowList[]>(apiEndpoints.account.borrows({ state: "Active" })),
        api.get<ReservationList[]>(apiEndpoints.account.reservations({ state: "Active" })),
        api.get<FineList[]>(apiEndpoints.account.fines({ paid: false })),
      ]);
      setSummary(summaryData);
      setBorrows(borrowsData);
      setReservations(reservationsData);
      setFines(finesData);
    } catch {
      // data fetch failures are non-fatal; sections will show empty state
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, loadData]);

  const handleCancelReservation = async (reservationId: string) => {
    setCancellingId(reservationId);
    try {
      await api.post(apiEndpoints.reservations.cancel(reservationId));
      setReservations((prev) => prev.filter((r) => r.id !== reservationId));
    } catch {
      // silently fail; reservation stays in list
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayFines = async () => {
    setPayingFines(true);
    try {
      await api.post(apiEndpoints.account.payFines);
      setFines([]);
      if (summary) setSummary({ ...summary, unpaidFineAmount: 0 });
    } catch {
      // silently fail
    } finally {
      setPayingFines(false);
    }
  };

  if (authLoading || (user && dataLoading)) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <p className="text-[#A89F91]">Loading…</p>
      </main>
    );
  }

  if (!user) return null;

  const totalUnpaid = fines.reduce((sum, f) => sum + f.amount, 0);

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
              reservations={summary?.activeReservationCount ?? reservations.length}
              borrowed={summary?.activeBorrowCount ?? borrows.length}
              fines={summary?.unpaidFineAmount ?? totalUnpaid}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="space-y-12">
          {/* Reservations */}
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
                description="When you reserve a book or periodical, it will appear here with your expiry information."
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
                    onCancel={handleCancelReservation}
                    isCancelling={cancellingId === reservation.id}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Borrows */}
          <section>
            <SectionHeader title="Active Borrows" icon={BookOpen} iconColor="orange" />

            {borrows.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
                <p className="text-[#A89F91]">No books currently borrowed.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {borrows.map((borrow) => (
                  <BorrowCard key={borrow.id} borrow={borrow} />
                ))}
              </div>
            )}
          </section>

          {/* Fines */}
          <section>
            <SectionHeader title="Outstanding Fines" icon={DollarSign} iconColor="orange" />

            {fines.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-medium text-[#2D3A31]">No Unpaid Fines</p>
                    <p className="text-sm text-[#A89F91]">Your account is in good standing.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {fines.map((fine) => (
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
                          <p className="text-sm text-[#A89F91] mt-1">{fine.description}</p>
                        )}
                      </div>
                      <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#C27B66]">
                        ${fine.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}

                <div className="bg-[#2D3A31] rounded-3xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/60 text-sm">Total Outstanding</p>
                      <p className="text-3xl font-[family-name:var(--font-heading)] font-bold">
                        ${totalUnpaid.toFixed(2)}
                      </p>
                    </div>
                    <ActionButton
                      variant="secondary"
                      size="md"
                      onClick={handlePayFines}
                      disabled={payingFines}
                      loading={payingFines}
                    >
                      Pay Now
                    </ActionButton>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
