"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { BookOpen, Plus, Library, AlertCircle, CheckCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { libraryApi } from "@/lib/api/features";
import type { UserList, PhysicalCopyDetail } from "@/lib/api/types";
import { BorrowWithDetails } from "./components/types";
import { NewBorrowModal } from "./components/NewBorrowModal";
import { ReturnModal } from "./components/ReturnModal";
import { BorrowRow } from "./components/BorrowRow";

export default function EmployeePage() {
  const [borrows, setBorrows] = useState<BorrowWithDetails[]>([]);
  const [users, setUsers] = useState<UserList[]>([]);
  const [copies, setCopies] = useState<PhysicalCopyDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isNewBorrowOpen, setIsNewBorrowOpen] = useState(false);
  const [returnBorrow, setReturnBorrow] = useState<BorrowWithDetails | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [returningBorrowId, setReturningBorrowId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [borrowsRes, usersRes, copiesRes] = await Promise.all([
        libraryApi.borrows.list(),
        libraryApi.users.list(),
        libraryApi.inventory.listCopies(),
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

  const filteredBorrows = useMemo(() => {
    return borrows.filter((borrow) => {
      const matchesSearch =
        searchQuery === "" ||
        (borrow.titleName ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (borrow.userName ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (borrow.copyEvidenceIdentifier ?? "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Overdue" && borrow.isOverdue) ||
        (statusFilter !== "Overdue" && borrow.borrowState === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [borrows, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const active = borrows.filter((b) => b.borrowState === "Active").length;
    const overdue = borrows.filter((b) => b.isOverdue).length;
    const returned = borrows.filter((b) => b.borrowState === "Returned").length;
    return { active, overdue, returned, total: borrows.length };
  }, [borrows]);

  const handleNewBorrow = async (userId: string, copyId: string, dueDate: string) => {
    try {
      await libraryApi.borrows.create({
        userId,
        physicalCopyId: copyId,
        dueDate: new Date(dueDate).toISOString(),
      });
      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create borrow");
    }
  };

  const handleReturn = async (
    borrowId: string,
    returnState: "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged",
    physicalCopyState: "Available" | "Damaged",
  ) => {
    setReturningBorrowId(borrowId);
    try {
      await libraryApi.borrows.returnBorrow(borrowId, { returnState, physicalCopyState });
      await fetchData();
      setIsReturnOpen(false);
      setReturnBorrow(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to process return");
    } finally {
      setReturningBorrowId(null);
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

      <NewBorrowModal
        isOpen={isNewBorrowOpen}
        onClose={() => setIsNewBorrowOpen(false)}
        onSubmit={handleNewBorrow}
        users={users}
        copies={copies}
      />

      <ReturnModal
        key={returnBorrow?.id ?? "return-modal"}
        isOpen={isReturnOpen}
        onClose={() => {
          setIsReturnOpen(false);
          setReturnBorrow(null);
        }}
        borrow={returnBorrow}
        onSubmit={handleReturn}
        isSubmitting={returningBorrowId === returnBorrow?.id}
      />
    </main>
  );
}
