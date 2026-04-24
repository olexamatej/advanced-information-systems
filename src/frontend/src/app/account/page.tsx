"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  DollarSign,
  Library,
  AlertCircle,
  Loader2,
  CheckCircle,
} from "lucide-react";
import HeroBackground from "@/components/ui/HeroBackground";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";

interface UserDetail {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
}

interface AccountSummary {
  user: UserDetail;
  activeBorrowCount: number;
  activeReservationCount: number;
  unpaidFineAmount: number;
}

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

export default function AccountPage() {
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account/summary", { credentials: "include" })
      .then(async (res) => {
        if (res.status === 401) {
          throw new Error("UNAUTHORIZED");
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            data.errors?.join(" ") || "Failed to load account data."
          );
        }
        return res.json();
      })
      .then((data: AccountSummary) => {
        setSummary(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.message === "UNAUTHORIZED") {
          setError("UNAUTHORIZED");
        } else {
          setError(err.message);
        }
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
          <p className="text-[#A89F91]">Loading your account...</p>
        </div>
      </main>
    );
  }

  if (error === "UNAUTHORIZED") {
    return (
      <main className="min-h-screen bg-[#F9F8F4]">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#DCCFC2]/50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[#A89F91]" strokeWidth={1.5} />
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31] mb-3">
            Please Sign In
          </h1>
          <p className="text-[#A89F91] mb-6">
            You need to be signed in to view your account.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300"
          >
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  if (error || !summary) {
    return (
      <main className="min-h-screen bg-[#F9F8F4]">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#C27B66]/10 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[#C27B66]" strokeWidth={1.5} />
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31] mb-3">
            Something Went Wrong
          </h1>
          <p className="text-[#A89F91] mb-6">{error || "Could not load account data."}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  const user = summary.user;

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
              {user.roles.length > 0 && (
                <p className="text-white/40 text-sm mt-1">
                  {user.roles.join(", ")}
                </p>
              )}
            </div>

            <HeroStats
              reservations={summary.activeReservationCount}
              borrowed={summary.activeBorrowCount}
              fines={summary.unpaidFineAmount}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="space-y-12">
          {/* Reservations */}
          <section>
            <SectionHeader title="My Reservations" icon={Bookmark} />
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
          </section>

          {/* Borrows */}
          <section>
            <SectionHeader title="Active Borrows" icon={BookOpen} />
            <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-medium text-[#2D3A31]">No Active Borrows</p>
                  <p className="text-sm text-[#A89F91]">
                    You haven&apos;t borrowed any items yet. Visit the catalog to get started.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Fines */}
          <section>
            <SectionHeader title="Outstanding Fines" icon={DollarSign} />
            <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-medium text-[#2D3A31]">No Unpaid Fines</p>
                  <p className="text-sm text-[#A89F91]">
                    Your account is in good standing.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
