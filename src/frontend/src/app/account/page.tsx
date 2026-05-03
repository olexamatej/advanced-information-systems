"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  Calendar,
  Clock3,
  DollarSign,
  Library,
  AlertCircle,
  Loader2,
  CheckCircle,
  X,
  Pencil,
  Save,
} from "lucide-react";
import HeroBackground from "@/components/ui/HeroBackground";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { api, ApiError } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import { useAuth } from "@/lib/auth";
import type { AccountSummary, BorrowList, ReservationList, FineList, UserDetail } from "@/lib/api/types";

interface ProfileFormState {
  name: string;
  surname: string;
  email: string;
}

type ProfileFormErrors = Partial<Record<keyof ProfileFormState, string>>;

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
              Checked Out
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

function getBorrowTimingInfo(borrow: BorrowList) {
  const dueDate = new Date(borrow.dueDate);
  const now = new Date();
  const diffMs = dueDate.getTime() - now.getTime();
  const msPerDay = 1000 * 60 * 60 * 24;
  const isOverdue = diffMs < 0;

  if (isOverdue) {
    const overdueDays = Math.max(1, Math.ceil(Math.abs(diffMs) / msPerDay));
    return {
      isOverdue: true,
      label: `${overdueDays} overdue day${overdueDays === 1 ? "" : "s"}`,
    };
  }

  const remainingDays = Math.max(0, Math.ceil(diffMs / msPerDay));
  return {
    isOverdue: false,
    label: `${remainingDays} day${remainingDays === 1 ? "" : "s"} remaining`,
  };
}

function getReservationTimingInfo(reservation: ReservationList) {
  if (!reservation.expiryDate) {
    return {
      isExpired: false,
      label: "No expiry date",
    };
  }

  const expiryDate = new Date(reservation.expiryDate);
  const now = new Date();

  if (Number.isNaN(expiryDate.getTime())) {
    return {
      isExpired: false,
      label: "Expiry date unavailable",
    };
  }

  const diffMs = expiryDate.getTime() - now.getTime();
  const isExpired = diffMs < 0;
  const absMs = Math.abs(diffMs);
  const msPerHour = 1000 * 60 * 60;
  const msPerDay = msPerHour * 24;
  const days = Math.floor(absMs / msPerDay);
  const hours = Math.ceil((absMs % msPerDay) / msPerHour);

  if (isExpired) {
    const overdueDays = Math.max(1, Math.ceil(absMs / msPerDay));
    return {
      isExpired: true,
      label: `${overdueDays} day${overdueDays === 1 ? "" : "s"} expired`,
    };
  }

  if (days === 0) {
    const remainingHours = Math.max(1, hours);
    return {
      isExpired: false,
      label: `${remainingHours} hour${remainingHours === 1 ? "" : "s"} remaining`,
    };
  }

  return {
    isExpired: false,
    label: `${days} day${days === 1 ? "" : "s"}${hours > 0 ? ` ${hours} hour${hours === 1 ? "" : "s"}` : ""} remaining`,
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
}

function validateProfileForm(form: ProfileFormState): ProfileFormErrors {
  const errors: ProfileFormErrors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!form.name.trim()) {
    errors.name = "First name is required.";
  } else if (form.name.trim().length > 50) {
    errors.name = "First name can be at most 50 characters.";
  }

  if (!form.surname.trim()) {
    errors.surname = "Last name is required.";
  } else if (form.surname.trim().length > 50) {
    errors.surname = "Last name can be at most 50 characters.";
  }

  if (!form.email.trim()) {
    errors.email = "Email address is required.";
  } else if (form.email.trim().length > 256) {
    errors.email = "Email address can be at most 256 characters.";
  } else if (!emailPattern.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  return errors;
}

export default function AccountPage() {
  const { refresh } = useAuth();
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [borrows, setBorrows] = useState<BorrowList[]>([]);
  const [reservations, setReservations] = useState<ReservationList[]>([]);
  const [fines, setFines] = useState<FineList[]>([]);

  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingBorrows, setLoadingBorrows] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(true);
  const [loadingFines, setLoadingFines] = useState(true);

  const [errorSummary, setErrorSummary] = useState<string | null>(null);
  const [errorBorrows, setErrorBorrows] = useState<string | null>(null);
  const [errorReservations, setErrorReservations] = useState<string | null>(null);
  const [errorFines, setErrorFines] = useState<string | null>(null);

  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payingAll, setPayingAll] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileFormState>({
    name: "",
    surname: "",
    email: "",
  });
  const [profileErrors, setProfileErrors] = useState<ProfileFormErrors>({});
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const s = await libraryApi.account.summary();
        setSummary(s);
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          setErrorSummary("UNAUTHORIZED");
        } else {
          setErrorSummary(getErrorMessage(err, "Failed to load account data."));
        }
      } finally {
        setLoadingSummary(false);
      }

      libraryApi.account.borrows({ state: "Active" })
        .then((data) => setBorrows(data))
        .catch((err: unknown) => setErrorBorrows(getErrorMessage(err, "Failed to load borrows.")))
        .finally(() => setLoadingBorrows(false));

      libraryApi.account.reservations({ state: "Active" })
        .then((data) => setReservations(data))
        .catch((err: unknown) =>
          setErrorReservations(getErrorMessage(err, "Failed to load reservations."))
        )
        .finally(() => setLoadingReservations(false));

      libraryApi.account.fines({ paid: false })
        .then((data) => setFines(data))
        .catch((err: unknown) => setErrorFines(getErrorMessage(err, "Failed to load fines.")))
        .finally(() => setLoadingFines(false));
    })();
  }, []);

  const beginProfileEdit = () => {
    const currentUser = summary?.user;
    if (!currentUser) return;

    setProfileForm({
      name: currentUser.name,
      surname: currentUser.surname,
      email: currentUser.email,
    });
    setProfileErrors({});
    setProfileError(null);
    setProfileSuccess(null);
    setIsEditingProfile(true);
  };

  const cancelProfileEdit = () => {
    setIsEditingProfile(false);
    setProfileErrors({});
    setProfileError(null);
  };

  const updateProfileField = (field: keyof ProfileFormState, value: string) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setProfileErrors((prev) => ({ ...prev, [field]: undefined }));
    setProfileError(null);
    setProfileSuccess(null);
  };

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanedForm = {
      name: profileForm.name.trim(),
      surname: profileForm.surname.trim(),
      email: profileForm.email.trim(),
    };
    const validationErrors = validateProfileForm(cleanedForm);

    if (Object.keys(validationErrors).length > 0) {
      setProfileErrors(validationErrors);
      return;
    }

    setSavingProfile(true);
    setProfileError(null);
    setProfileSuccess(null);

    try {
      const updatedUser = await api.patch<UserDetail>(
        apiEndpoints.account.updateProfile,
        cleanedForm,
      );
      setSummary((prev) => (prev ? { ...prev, user: updatedUser } : prev));
      setProfileForm({
        name: updatedUser.name,
        surname: updatedUser.surname,
        email: updatedUser.email,
      });
      setIsEditingProfile(false);
      setProfileSuccess("Profile details updated.");
      await refresh();
    } catch (err: unknown) {
      setProfileError(getErrorMessage(err, "Failed to update profile details."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancel = async (id: string) => {
    setCancelingId(id);
    setErrorReservations(null);
    try {
      await api.post(apiEndpoints.reservations.cancel(id), {});
      setReservations((prev) => prev.filter((r) => r.id !== id));
      setSummary((prev) =>
        prev
          ? { ...prev, activeReservationCount: prev.activeReservationCount - 1 }
          : prev
      );
    } catch (err: unknown) {
      setErrorReservations(getErrorMessage(err, "Failed to cancel reservation."));
    } finally {
      setCancelingId(null);
    }
  };

  const handlePayFine = async (id: string) => {
    setPayingId(id);
    setErrorFines(null);
    try {
      const result = await api.post<{
        paidFineIds: string[];
        totalPaid: number;
      }>(apiEndpoints.account.payFines, { fineIds: [id] });
      setFines((prev) =>
        prev.filter((f) => !result.paidFineIds.includes(f.id))
      );
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              unpaidFineAmount: Math.max(
                0,
                prev.unpaidFineAmount - result.totalPaid
              ),
            }
          : prev
      );
    } catch (err: unknown) {
      setErrorFines(getErrorMessage(err, "Failed to pay fine."));
    } finally {
      setPayingId(null);
    }
  };

  const handlePayAll = async () => {
    setPayingAll(true);
    setErrorFines(null);
    try {
      const result = await api.post<{
        paidFineIds: string[];
        totalPaid: number;
      }>(apiEndpoints.account.payFines, { fineIds: fines.map((f) => f.id) });
      setFines((prev) =>
        prev.filter((f) => !result.paidFineIds.includes(f.id))
      );
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              unpaidFineAmount: Math.max(
                0,
                prev.unpaidFineAmount - result.totalPaid
              ),
            }
          : prev
      );
    } catch (err: unknown) {
      setErrorFines(getErrorMessage(err, "Failed to pay fines."));
    } finally {
      setPayingAll(false);
    }
  };

  if (loadingSummary) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
          <p className="text-[#A89F91]">Loading your account...</p>
        </div>
      </main>
    );
  }

  if (errorSummary === "UNAUTHORIZED") {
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

  if (errorSummary || !summary) {
    return (
      <main className="min-h-screen bg-[#F9F8F4]">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#C27B66]/10 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[#C27B66]" strokeWidth={1.5} />
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31] mb-3">
            Something Went Wrong
          </h1>
          <p className="text-[#A89F91] mb-6">
            {errorSummary || "Could not load account data."}
          </p>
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
  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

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
          {/* Profile */}
          <section className="bg-white rounded-3xl border border-[#E6E2DA] p-6 lg:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#A89F91] mb-2">
                  Account Details
                </p>
                <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-[#2D3A31]">
                  Personal information
                </h2>
              </div>
              {!isEditingProfile && (
                <button
                  type="button"
                  onClick={beginProfileEdit}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E6E2DA] px-5 py-2.5 text-sm font-medium text-[#2D3A31] transition-all duration-300 hover:border-[#8C9A84]/40 hover:bg-[#8C9A84]/10"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                  Edit
                </button>
              )}
            </div>

            {profileSuccess && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#8C9A84]/30 bg-[#8C9A84]/10 px-4 py-3 text-sm text-[#2D3A31]">
                <CheckCircle className="h-4 w-4 text-[#8C9A84]" strokeWidth={1.5} />
                {profileSuccess}
              </div>
            )}

            {profileError && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#C27B66]/30 bg-[#C27B66]/10 px-4 py-3 text-sm text-[#C27B66]">
                <AlertCircle className="h-4 w-4" strokeWidth={1.5} />
                {profileError}
              </div>
            )}

            {isEditingProfile ? (
              <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
                <div className="grid gap-5 md:grid-cols-3">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="mb-2 block text-sm font-medium text-[#2D3A31]"
                    >
                      First Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={profileForm.name}
                      onChange={(event) => updateProfileField("name", event.target.value)}
                      placeholder="John"
                      maxLength={50}
                      required
                      disabled={savingProfile}
                      className="w-full rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-[#2D3A31] placeholder-[#A89F91] transition-all duration-300 focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 disabled:opacity-60"
                    />
                    {profileErrors.name && (
                      <p className="mt-2 text-xs text-[#C27B66]">{profileErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="profile-surname"
                      className="mb-2 block text-sm font-medium text-[#2D3A31]"
                    >
                      Last Name
                    </label>
                    <input
                      id="profile-surname"
                      type="text"
                      value={profileForm.surname}
                      onChange={(event) => updateProfileField("surname", event.target.value)}
                      placeholder="Doe"
                      maxLength={50}
                      required
                      disabled={savingProfile}
                      className="w-full rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-[#2D3A31] placeholder-[#A89F91] transition-all duration-300 focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 disabled:opacity-60"
                    />
                    {profileErrors.surname && (
                      <p className="mt-2 text-xs text-[#C27B66]">{profileErrors.surname}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="mb-2 block text-sm font-medium text-[#2D3A31]"
                    >
                      Email Address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profileForm.email}
                      onChange={(event) => updateProfileField("email", event.target.value)}
                      placeholder="you@example.com"
                      maxLength={256}
                      required
                      disabled={savingProfile}
                      className="w-full rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-[#2D3A31] placeholder-[#A89F91] transition-all duration-300 focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 disabled:opacity-60"
                    />
                    {profileErrors.email && (
                      <p className="mt-2 text-xs text-[#C27B66]">{profileErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cancelProfileEdit}
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E6E2DA] px-5 py-2.5 text-sm font-medium text-[#A89F91] transition-all duration-300 hover:bg-[#F9F8F4] hover:text-[#2D3A31] disabled:opacity-60"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2D3A31] px-5 py-2.5 text-sm font-medium tracking-widest text-white uppercase transition-all duration-300 hover:bg-[#8C9A84] disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                    ) : (
                      <Save className="h-4 w-4" strokeWidth={1.5} />
                    )}
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <button
                  type="button"
                  onClick={beginProfileEdit}
                  className="rounded-2xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-left transition-all duration-300 hover:border-[#8C9A84]/40 hover:bg-[#8C9A84]/10"
                >
                  <p className="text-xs tracking-widest uppercase text-[#A89F91]">First Name</p>
                  <p className="mt-2 font-medium text-[#2D3A31]">{user.name}</p>
                </button>
                <button
                  type="button"
                  onClick={beginProfileEdit}
                  className="rounded-2xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-left transition-all duration-300 hover:border-[#8C9A84]/40 hover:bg-[#8C9A84]/10"
                >
                  <p className="text-xs tracking-widest uppercase text-[#A89F91]">Last Name</p>
                  <p className="mt-2 font-medium text-[#2D3A31]">{user.surname}</p>
                </button>
                <button
                  type="button"
                  onClick={beginProfileEdit}
                  className="rounded-2xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3 text-left transition-all duration-300 hover:border-[#8C9A84]/40 hover:bg-[#8C9A84]/10"
                >
                  <p className="text-xs tracking-widest uppercase text-[#A89F91]">Email Address</p>
                  <p className="mt-2 break-all font-medium text-[#2D3A31]">{user.email}</p>
                </button>
              </div>
            )}
          </section>

          {/* Reservations */}
          <section>
            <SectionHeader title="My Reservations" icon={Bookmark} />
            {errorReservations && (
              <div className="flex items-center gap-2 text-[#C27B66] text-sm mb-4">
                <AlertCircle className="w-4 h-4" />
                {errorReservations}
              </div>
            )}
            {loadingReservations ? (
              <div className="flex items-center justify-center py-16 bg-white rounded-3xl border border-[#E6E2DA]">
                <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
              </div>
            ) : reservations.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="No Active Reservations"
                description="When you reserve a book or periodical, it will appear here."
                action={
                  <Link
                    href="/catalog"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300"
                  >
                    <Library className="w-4 h-4" strokeWidth={1.5} />
                    Browse Collection & Reserve
                  </Link>
                }
              />
            ) : (
              <div className="bg-white rounded-3xl border border-[#E6E2DA] overflow-hidden">
                {reservations.map((r) => {
                  const timing = getReservationTimingInfo(r);

                  return (
                    <div
                      key={r.id}
                      className="p-6 border-b border-[#E6E2DA] last:border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-medium text-[#2D3A31]">
                            {r.titleName || "Unknown Title"}
                          </p>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                              timing.isExpired
                                ? "bg-[#C27B66]/10 text-[#C27B66]"
                                : "bg-[#8C9A84]/10 text-[#2D3A31]"
                            }`}
                          >
                            <Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            {timing.label}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#A89F91]">
                          {r.state}
                          {r.expiryDate ? ` · Expires ${formatDate(r.expiryDate)}` : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCancel(r.id)}
                        disabled={cancelingId === r.id}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E6E2DA] text-sm text-[#2D3A31] hover:bg-[#C27B66]/10 hover:text-[#C27B66] hover:border-[#C27B66]/30 transition-all duration-300 disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        {cancelingId === r.id ? "Canceling..." : "Cancel"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Borrows */}
          <section>
            <SectionHeader title="Checked Out To Me" icon={BookOpen} />
            {errorBorrows && (
              <div className="flex items-center gap-2 text-[#C27B66] text-sm mb-4">
                <AlertCircle className="w-4 h-4" />
                {errorBorrows}
              </div>
            )}
            {loadingBorrows ? (
              <div className="flex items-center justify-center py-16 bg-white rounded-3xl border border-[#E6E2DA]">
                <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
              </div>
            ) : borrows.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                    <CheckCircle
                      className="w-5 h-5 text-[#8C9A84]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-[#2D3A31]">
                      No Checked Out Items
                    </p>
                    <p className="text-sm text-[#A89F91]">
                      Your currently borrowed titles will appear here with due dates and return timing.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {borrows.map((b) => {
                  const timing = getBorrowTimingInfo(b);

                  return (
                    <div
                      key={b.id}
                      className={`rounded-3xl border p-6 ${
                        timing.isOverdue
                          ? "bg-[#FFF7F5] border-[#C27B66]/30"
                          : "bg-white border-[#E6E2DA]"
                      }`}
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-[family-name:var(--font-heading)] text-xl text-[#2D3A31]">
                            {b.titleName || "Unknown Title"}
                          </p>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                              timing.isOverdue
                                ? "bg-[#C27B66]/10 text-[#C27B66]"
                                : "bg-[#8C9A84]/10 text-[#8C9A84]"
                            }`}
                          >
                            {timing.isOverdue ? "Overdue" : "On time"}
                          </span>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#2D3A31]/5 text-[#2D3A31] capitalize">
                            {b.borrowState.toLowerCase()}
                          </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 border border-[#E6E2DA]">
                            <div className="flex items-center gap-2 text-[#A89F91] text-xs tracking-wider uppercase">
                              <Calendar className="w-4 h-4" strokeWidth={1.5} />
                              Borrowed On
                            </div>
                            <p className="mt-2 text-sm font-medium text-[#2D3A31]">
                              {formatDate(b.borrowTimeStamp)}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 border border-[#E6E2DA]">
                            <div className="flex items-center gap-2 text-[#A89F91] text-xs tracking-wider uppercase">
                              <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                              Due Back
                            </div>
                            <p className="mt-2 text-sm font-medium text-[#2D3A31]">
                              {formatDate(b.dueDate)}
                            </p>
                          </div>

                          <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 border border-[#E6E2DA]">
                            <div className="flex items-center gap-2 text-[#A89F91] text-xs tracking-wider uppercase">
                              <Clock3 className="w-4 h-4" strokeWidth={1.5} />
                              Return Window
                            </div>
                            <p
                              className={`mt-2 text-sm font-medium ${
                                timing.isOverdue ? "text-[#C27B66]" : "text-[#2D3A31]"
                              }`}
                            >
                              {timing.label}
                            </p>
                          </div>
                        </div>
                      </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Fines */}
          <section>
            <SectionHeader
              title="Outstanding Fines"
              icon={DollarSign}
              action={
                fines.length > 0 ? (
                  <button
                    onClick={handlePayAll}
                    disabled={payingAll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 disabled:opacity-50"
                  >
                    {payingAll ? "Paying..." : "Pay All"}
                  </button>
                ) : null
              }
            />
            {errorFines && (
              <div className="flex items-center gap-2 text-[#C27B66] text-sm mb-4">
                <AlertCircle className="w-4 h-4" />
                {errorFines}
              </div>
            )}
            {loadingFines ? (
              <div className="flex items-center justify-center py-16 bg-white rounded-3xl border border-[#E6E2DA]">
                <Loader2 className="w-8 h-8 text-[#8C9A84] animate-spin" />
              </div>
            ) : fines.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-[#E6E2DA]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                    <CheckCircle
                      className="w-5 h-5 text-[#8C9A84]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-[#2D3A31]">
                      No Unpaid Fines
                    </p>
                    <p className="text-sm text-[#A89F91]">
                      Your account is in good standing.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#E6E2DA] overflow-hidden">
                {fines.map((f) => (
                  <div
                    key={f.id}
                    className="p-6 border-b border-[#E6E2DA] last:border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium text-[#2D3A31]">
                        {f.fineType}
                      </p>
                      {f.description && (
                        <p className="text-sm text-[#A89F91]">
                          {f.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-[#C27B66]">
                        ${f.amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handlePayFine(f.id)}
                        disabled={payingId === f.id}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 disabled:opacity-50"
                      >
                        {payingId === f.id ? "Paying..." : "Pay"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
