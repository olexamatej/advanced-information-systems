"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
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
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { BorrowList, BorrowDetail } from "@/lib/api/types";
import type { ReturnState } from "@/lib/api/endpoints";

export default function EmployeePage() {
  const [borrows, setBorrows] = useState<BorrowDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isNewBorrowOpen, setIsNewBorrowOpen] = useState(false);
  const [returnBorrow, setReturnBorrow] = useState<BorrowWithDetails | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);

  const loadBorrows = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.get<BorrowList[]>(apiEndpoints.borrows.list());
      const details = await Promise.all(
        list.map((b) => api.get<BorrowDetail>(apiEndpoints.borrows.detail(b.id)))
      );
      setBorrows(details);
    } catch {
      // silently fail; borrows stays empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBorrows();
  }, [loadBorrows]);

  const filteredBorrows = useMemo(() => {
    return borrows.filter((borrow) => {
      const titleName = borrow.physicalCopy?.titleName ?? "";
      const userName = borrow.user ? `${borrow.user.name} ${borrow.user.surname}` : "";
      const copyId = borrow.physicalCopy?.evidenceIdentifier ?? "";

      const matchesSearch =
        searchQuery === "" ||
        titleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        copyId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "All" || borrow.borrowState === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [borrows, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const active = borrows.filter((b) => b.borrowState === "Active").length;
    const overdue = borrows.filter((b) => b.borrowState === "Overdue").length;
    const returned = borrows.filter((b) => b.borrowState === "Returned").length;
    return { active, overdue, returned, total: borrows.length };
  }, [borrows]);

  const handleNewBorrow = async (userId: string, physicalCopyId: string, dueDate: string) => {
    try {
      const created = await api.post<BorrowDetail>(apiEndpoints.borrows.create, {
        userId,
        physicalCopyId,
        dueDate,
      });
      setBorrows((prev) => [created, ...prev]);
    } catch {
      // error handled silently; modal stays open
    }
  };

  const handleReturn = async (borrowId: string, returnState: ReturnState) => {
    try {
      const updated = await api.post<BorrowDetail>(
        apiEndpoints.borrows.returnBorrow(borrowId),
        { returnState }
      );
      setBorrows((prev) => prev.map((b) => (b.id === borrowId ? updated : b)));
    } catch {
      // error handled silently
    }
    setIsReturnOpen(false);
    setReturnBorrow(null);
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
              { label: "Active", value: "Active" },
              { label: "Returned", value: "Returned" },
              { label: "Overdue", value: "Overdue" },
              { label: "Lost", value: "Lost" },
            ]}
          />
        </FilterToolbar>

        <SectionHeader
          title={loading ? "Loading…" : `Borrow Records (${filteredBorrows.length})`}
          icon={BookOpen}
        />

        {!loading && filteredBorrows.length === 0 ? (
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
      />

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
