"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { BookOpen, Plus, Library, AlertCircle, CheckCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { apiGet, apiPost } from "@/lib/api/fetch";
import { BorrowWithDetails } from "./components/types";
import { NewBorrowModal } from "./components/NewBorrowModal";
import { ReturnModal } from "./components/ReturnModal";
import { BorrowRow } from "./components/BorrowRow";

interface BorrowDto {
  id: string;
  userId: string;
  physicalCopyId: string;
  borrowTimeStamp: string;
  dueDate: string;
  borrowState: string;
  returnState: string;
}

interface UserDto {
  id: string;
  name: string;
  surname: string;
  email: string;
}

interface CopyDto {
  id: string;
  evidenceIdentifier: string;
  titleId: string;
  titleName: string;
  state: string;
  purchaseDate: string;
}

export default function EmployeePage() {
  const [borrows, setBorrows] = useState<BorrowDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [copies, setCopies] = useState<CopyDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isNewBorrowOpen, setIsNewBorrowOpen] = useState(false);
  const [returnBorrow, setReturnBorrow] = useState<BorrowWithDetails | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [borrowsRes, usersRes, copiesRes] = await Promise.all([
        apiGet<BorrowDto[]>("/api/borrows"),
        apiGet<UserDto[]>("/api/users"),
        apiGet<CopyDto[]>("/api/inventory/copies"),
      ]);
      setBorrows(borrowsRes);
      setUsers(usersRes);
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

  const borrowsWithDetails: BorrowWithDetails[] = useMemo(() => {
    return borrows.map((borrow) => {
      const user = users.find((u) => u.id === borrow.userId);
      const copy = copies.find((c) => c.id === borrow.physicalCopyId);
      const titleName = copy?.titleName || "Unknown Title";

      return {
        id: borrow.id,
        userName: user ? `${user.name} ${user.surname}` : "Unknown User",
        userEmail: user?.email || "",
        titleName,
        copyId: copy ? copy.evidenceIdentifier.slice(-8) : borrow.physicalCopyId.slice(-8),
        borrowState: borrow.borrowState,
        returnState: borrow.returnState === "NotReturned" ? null : borrow.returnState,
        dueDate: borrow.dueDate,
        borrowTimeStamp: borrow.borrowTimeStamp,
      };
    });
  }, [borrows, users, copies]);

  const filteredBorrows = useMemo(() => {
    return borrowsWithDetails.filter((borrow) => {
      const matchesSearch =
        searchQuery === "" ||
        borrow.titleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrow.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        borrow.copyId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "All" || borrow.borrowState === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [borrowsWithDetails, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const active = borrows.filter((b) => b.borrowState === "Active").length;
    const overdue = borrows.filter(
      (b) => b.borrowState === "Active" && new Date(b.dueDate) < new Date()
    ).length;
    const returned = borrows.filter((b) => b.borrowState === "Returned").length;
    return { active, overdue, returned, total: borrows.length };
  }, [borrows]);

  const handleNewBorrow = async (userId: string, copyId: string, dueDate: string) => {
    try {
      const created = await apiPost<BorrowDto>("/api/borrows", {
        userId,
        physicalCopyId: copyId,
        dueDate: new Date(dueDate).toISOString(),
      });
      setBorrows((prev) => [created, ...prev]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create borrow");
    }
  };

  const handleReturn = async (borrowId: string, returnState: "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged") => {
    try {
      const updated = await apiPost<BorrowDto>(`/api/borrows/${borrowId}/return`, { returnState });
      setBorrows((prev) =>
        prev.map((b) => (b.id === borrowId ? { ...updated, returnState: updated.returnState } : b))
      );
      setIsReturnOpen(false);
      setReturnBorrow(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to process return");
    }
  };

  const openReturnModal = (borrow: BorrowWithDetails) => {
    setReturnBorrow(borrow);
    setIsReturnOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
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
        title="Borrow & Return Management"
        description="Manage book checkouts, returns, and track overdue items"
        badge={{ icon: BookOpen, text: "Staff Portal" }}
        stats={
          <>
            <HeroStatCard icon={BookOpen} value={stats.active} label="Active" color="green" />
            <HeroStatCard icon={AlertCircle} value={stats.overdue} label="Overdue" color="red" />
            <HeroStatCard icon={CheckCircle} value={stats.returned} label="Returned" color="beige" />
            <HeroStatCard icon={Library} value={stats.total} label="Total" color="orange" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by title, user, or copy ID..."
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onClear={clearFilters}
          hasFilters={searchQuery !== "" || statusFilter !== "All"}
          actionButton={
            <button
              onClick={() => setIsNewBorrowOpen(true)}
              className="flex items-center gap-2 px-5 py-3 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              New Borrow
            </button>
          }
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Status", value: "All" },
              { label: "Active", value: "Active" },
              { label: "Returned", value: "Returned" },
              { label: "Overdue", value: "Overdue" },
            ]}
          />
        </FilterToolbar>

        <SectionHeader title={`Borrow Records (${filteredBorrows.length})`} icon={BookOpen} />

        {filteredBorrows.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No borrow records found"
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
          <div className="space-y-4">
            {filteredBorrows.map((borrow) => (
              <BorrowRow key={borrow.id} borrow={borrow} onReturn={openReturnModal} />
            ))}
          </div>
        )}
      </div>

      <NewBorrowModal isOpen={isNewBorrowOpen} onClose={() => setIsNewBorrowOpen(false)} onSubmit={handleNewBorrow} />

      <ReturnModal
        isOpen={isReturnOpen}
        onClose={() => {
          setIsReturnOpen(false);
          setReturnBorrow(null);
        }}
        borrow={returnBorrow}
        onSubmit={handleReturn}
      />
    </main>
  );
}
