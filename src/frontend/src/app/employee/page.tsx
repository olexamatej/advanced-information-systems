"use client";

import { useState, useMemo } from "react";
import {
  mockBorrows,
  mockPhysicalCopies,
  Borrow,
  BorrowState,
  PhysicalCopyState,
  getTitleById,
  getUserById,
} from "@/lib/mockData";
import { BookOpen, Plus, Library, AlertCircle, CheckCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { BorrowWithDetails } from "./components/types";
import { NewBorrowModal } from "./components/NewBorrowModal";
import { ReturnModal } from "./components/ReturnModal";
import { BorrowRow } from "./components/BorrowRow";

export default function EmployeePage() {
  const [borrows, setBorrows] = useState<Borrow[]>(mockBorrows);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isNewBorrowOpen, setIsNewBorrowOpen] = useState(false);
  const [returnBorrow, setReturnBorrow] = useState<BorrowWithDetails | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);

  const borrowsWithDetails: BorrowWithDetails[] = useMemo(() => {
    return borrows.map((borrow) => {
      const user = getUserById(borrow.userId);
      const copy = mockPhysicalCopies.find((c) => c.evidenceIdentifier === borrow.copyEvidenceIdentifier);
      const title = copy ? getTitleById(copy.titleId) : null;

      return {
        ...borrow,
        userName: user ? `${user.name} ${user.surname}` : "Unknown User",
        userEmail: user?.email || "",
        titleName: title?.title || "Unknown Title",
        copyId: borrow.copyEvidenceIdentifier.slice(-8),
      };
    });
  }, [borrows]);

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
    const active = borrows.filter((b) => b.borrowState === BorrowState.ACTIVE).length;
    const overdue = borrows.filter(
      (b) => b.borrowState === BorrowState.ACTIVE && new Date(b.dueDate) < new Date()
    ).length;
    const returned = borrows.filter((b) => b.borrowState === BorrowState.RETURNED).length;
    return { active, overdue, returned, total: borrows.length };
  }, [borrows]);

  const handleNewBorrow = (userId: number, copyId: string, dueDate: string) => {
    const newBorrow: Borrow = {
      id: Math.max(...borrows.map((b) => b.id), 0) + 1,
      userId,
      copyEvidenceIdentifier: copyId,
      borrowTimeStamp: new Date().toISOString(),
      borrowState: BorrowState.ACTIVE,
      returnState: null,
      dueDate,
    };
    setBorrows([newBorrow, ...borrows]);
  };

  const handleReturn = (borrowId: number, returnState: PhysicalCopyState) => {
    setBorrows(
      borrows.map((b) =>
        b.id === borrowId ? { ...b, borrowState: BorrowState.RETURNED, returnState } : b
      )
    );
  };

  const openReturnModal = (borrow: BorrowWithDetails) => {
    setReturnBorrow(borrow);
    setIsReturnOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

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
              { label: "Active", value: BorrowState.ACTIVE },
              { label: "Returned", value: BorrowState.RETURNED },
              { label: "Overdue", value: BorrowState.OVERDUE },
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
