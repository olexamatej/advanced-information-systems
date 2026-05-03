"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import { useAuth } from "@/lib/auth";
import { DollarSign, Briefcase, CheckCircle, Ban, Edit, AlertCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import { ModalForm } from "@/components/ui/Modal";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";

type Guid = string;

interface FineDto {
  id: Guid;
  amount: number;
  paid: boolean;
  payDate: string | null;
  fineType: string;
  description: string | null;
  userId: Guid;
  borrowId: Guid;
}

interface FineWithDetailsDto extends FineDto {
  userName: string;
  userEmail: string | null;
  borrowTitleName: string;
}

interface UserDto {
  id: Guid;
  name: string;
  surname: string;
  email: string | null;
}

interface BorrowDto {
  id: Guid;
  userId: Guid;
  physicalCopyId: Guid;
}

interface CopyDto {
  id: Guid;
  titleName: string;
}

function FineRow({
  fine,
  canEditAmount,
  onWaive,
  onEdit,
}: {
  fine: FineWithDetailsDto;
  canEditAmount: boolean;
  onWaive: (fine: FineWithDetailsDto) => void;
  onEdit: (fine: FineWithDetailsDto) => void;
}) {
  return (
    <div
      className={`bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-md ${
        fine.paid ? "border-[#E6E2DA] opacity-70" : "border-[#C27B66]/30"
      }`}
    >
      <div className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-3 lg:w-56">
            <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-[#2D3A31] text-sm truncate">{fine.userName}</p>
              <p className="text-xs text-[#A89F91] truncate">{fine.userEmail}</p>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  fine.paid ? "bg-green-100 text-green-700" : "bg-[#C27B66]/10 text-[#C27B66]"
                }`}
              >
                {fine.paid ? "Paid" : "Unpaid"}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F9F8F4] text-[#2D3A31]">
                {fine.fineType}
              </span>
            </div>
            <p className="text-sm text-[#2D3A31] truncate">{fine.borrowTitleName}</p>
            {fine.description && <p className="text-xs text-[#A89F91] truncate">{fine.description}</p>}
          </div>

          <div className="text-right lg:w-40">
            <p className={`text-xl font-bold ${fine.paid ? "text-green-600" : "text-[#C27B66]"}`}>
              ${fine.amount.toFixed(2)}
            </p>
            <p className="text-xs text-[#A89F91]">{fine.paid ? "Settled fine" : "Outstanding balance"}</p>
          </div>

          {!fine.paid && (
            <div className="flex items-center gap-2">
              {canEditAmount && (
                <button
                  onClick={() => onEdit(fine)}
                  className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"
                  title="Edit fine amount"
                >
                  <Edit className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
              <button
                onClick={() => onWaive(fine)}
                className="flex items-center gap-1 px-4 py-2 bg-[#C27B66] text-white rounded-full text-sm font-medium hover:bg-[#A05A45] transition-colors"
              >
                <Ban className="w-4 h-4" strokeWidth={1.5} />
                Waive
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FeeManagementPage() {
  const { user } = useAuth();
  const canEditAmount = user?.roles.includes("Admin") ?? false;

  const [fines, setFines] = useState<FineWithDetailsDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isWaiveOpen, setIsWaiveOpen] = useState(false);
  const [selectedFine, setSelectedFine] = useState<FineWithDetailsDto | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [waiveReason, setWaiveReason] = useState("");

  const fetchFines = async () => {
    try {
      setLoading(true);
      const [finesData, usersData, borrowsData, copiesData] = await Promise.all([
        libraryApi.fines.list(),
        libraryApi.users.list(),
        libraryApi.borrows.list(),
        libraryApi.inventory.listCopies(),
      ]);

      const detailedFines = finesData.map((fine) => {
        const userDetails = usersData.find((user) => user.id === fine.userId);
        const borrowDetails = borrowsData.find((borrow) => borrow.id === fine.borrowId);
        const copyDetails = copiesData.find((copy) => copy.id === borrowDetails?.physicalCopyId);

        return {
          ...fine,
          fineType: String(fine.fineType),
          userName: userDetails ? `${userDetails.name} ${userDetails.surname}` : "Unknown user",
          userEmail: userDetails?.email ?? null,
          borrowTitleName: copyDetails?.titleName ?? "Unknown title",
        };
      });

      setFines(detailedFines);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load fines");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchFines();
  }, []);

  const filteredFines = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return fines.filter((fine) => {
      const matchesSearch =
        normalizedSearch === "" ||
        fine.userName.toLowerCase().includes(normalizedSearch) ||
        (fine.userEmail ?? "").toLowerCase().includes(normalizedSearch) ||
        fine.borrowTitleName.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Paid" && fine.paid) ||
        (statusFilter === "Unpaid" && !fine.paid);

      const matchesType = typeFilter === "All" || fine.fineType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [fines, searchQuery, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const unpaidFines = fines.filter((fine) => !fine.paid);
    const paidFines = fines.filter((fine) => fine.paid);

    return {
      totalFines: fines.length,
      unpaidCount: unpaidFines.length,
      unpaidAmount: unpaidFines.reduce((sum, fine) => sum + fine.amount, 0),
      paidAmount: paidFines.reduce((sum, fine) => sum + fine.amount, 0),
    };
  }, [fines]);

  const handleEditFine = async () => {
    if (!selectedFine) return;

    try {
      await api.patch<FineDto>(apiEndpoints.fines.update(selectedFine.id), {
        id: selectedFine.id,
        amount: parseFloat(editAmount),
        description: selectedFine.description,
      });
      setIsEditOpen(false);
      await fetchFines();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to edit fine");
    }
  };

  const handleWaiveFine = async () => {
    if (!selectedFine) return;

    try {
      await api.post<FineDto>(apiEndpoints.fines.waive(selectedFine.id), { reason: waiveReason });
      setIsWaiveOpen(false);
      await fetchFines();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to waive fine");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setTypeFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/employee"
        backLabel="Back to Dashboard"
        title="Fee & Overdue Management"
        description="Review outstanding fines, waive charges, and keep overdue balances under control"
        badge={{ icon: Briefcase, text: "Staff Portal" }}
        stats={
          <>
            <HeroStatCard icon={DollarSign} value={stats.totalFines} label="All Fines" color="green" />
            <HeroStatCard icon={AlertCircle} value={stats.unpaidCount} label="Unpaid Fines" color="red" />
            <HeroStatCard
              icon={DollarSign}
              value={`$${stats.unpaidAmount.toFixed(2)}`}
              label="Outstanding Balance"
              color="orange"
            />
            <HeroStatCard
              icon={CheckCircle}
              value={`$${stats.paidAmount.toFixed(2)}`}
              label="Collected"
              color="beige"
            />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by user or title..."
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onClear={clearFilters}
          hasFilters={searchQuery !== "" || statusFilter !== "All" || typeFilter !== "All"}
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Fines", value: "All" },
              { label: "Unpaid", value: "Unpaid" },
              { label: "Paid", value: "Paid" },
            ]}
          />
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { label: "All Types", value: "All" },
              ...["LateFee", "DamageFee", "LostItem", "Other"].map((type) => ({
                label: type,
                value: type,
              })),
            ]}
          />
        </FilterToolbar>

        {loading && <div className="text-[#A89F91] py-8">Loading fines...</div>}
        {error && <div className="text-[#C27B66] py-8">{error}</div>}

        {!loading && !error && (
          <>
            <SectionHeader title={`Fines (${filteredFines.length})`} icon={DollarSign} />
            {filteredFines.length === 0 ? (
              <EmptyState
                icon={CheckCircle}
                title="No fines found"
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
                {filteredFines.map((fine) => (
                  <FineRow
                    key={fine.id}
                    fine={fine}
                    canEditAmount={canEditAmount}
                    onWaive={(currentFine) => {
                      setSelectedFine(currentFine);
                      setWaiveReason("");
                      setIsWaiveOpen(true);
                    }}
                    onEdit={(currentFine) => {
                      setSelectedFine(currentFine);
                      setEditAmount(currentFine.amount.toString());
                      setIsEditOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ModalForm
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Fine"
        onSubmit={(e) => {
          e.preventDefault();
          void handleEditFine();
        }}
        submitLabel="Save Changes"
      >
        <div className="bg-[#F9F8F4] rounded-2xl p-4">
          <p className="text-sm text-[#2D3A31]">{selectedFine?.userName}</p>
          <p className="text-xs text-[#A89F91] mt-1">{selectedFine?.borrowTitleName}</p>
        </div>
        <input
          type="number"
          step="0.01"
          min="0"
          value={editAmount}
          onChange={(e) => setEditAmount(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
      </ModalForm>

      <ModalForm
        isOpen={isWaiveOpen}
        onClose={() => setIsWaiveOpen(false)}
        title="Waive Fine"
        onSubmit={(e) => {
          e.preventDefault();
          void handleWaiveFine();
        }}
        submitLabel="Waive Fine"
      >
        <div className="text-center p-4 bg-[#F9F8F4] rounded-2xl">
          <p className="text-3xl font-bold text-[#C27B66]">${selectedFine?.amount.toFixed(2)}</p>
        </div>
        <textarea
          value={waiveReason}
          onChange={(e) => setWaiveReason(e.target.value)}
          placeholder="Reason for waiver..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 resize-none"
          required
        />
      </ModalForm>
    </main>
  );
}
