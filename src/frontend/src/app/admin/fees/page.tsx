"use client";

import { useState, useEffect, useMemo } from "react";
import { DollarSign, Shield, CheckCircle, Ban, Edit, AlertCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import { ModalForm } from "@/components/ui/Modal";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { FineList, UserList } from "@/lib/api/types";
import type { FineType } from "@/lib/api/endpoints";

interface FineWithDetails extends FineList {
  userName: string;
  userEmail: string;
}

const FINE_TYPES: FineType[] = ["LateFee", "DamageFee", "LostItem", "Other"];

function FineRow({ fine, onWaive, onEdit }: { fine: FineWithDetails; onWaive: (fine: FineWithDetails) => void; onEdit: (fine: FineWithDetails) => void }) {
  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-md ${fine.paid ? "border-[#E6E2DA] opacity-70" : "border-[#C27B66]/30"}`}>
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
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${fine.paid ? "bg-green-100 text-green-700" : "bg-[#C27B66]/10 text-[#C27B66]"}`}>{fine.paid ? "Paid" : "Unpaid"}</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F9F8F4] text-[#2D3A31]">{fine.fineType}</span>
            </div>
            {fine.description && <p className="text-xs text-[#A89F91] truncate">{fine.description}</p>}
          </div>
          <div className="text-right lg:w-32">
            <p className={`text-xl font-bold ${fine.paid ? "text-green-600" : "text-[#C27B66]"}`}>${fine.amount.toFixed(2)}</p>
          </div>
          {!fine.paid && (
            <div className="flex items-center gap-2">
              <button onClick={() => onEdit(fine)} className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"><Edit className="w-4 h-4" strokeWidth={1.5} /></button>
              <button onClick={() => onWaive(fine)} className="flex items-center gap-1 px-4 py-2 bg-[#C27B66] text-white rounded-full text-sm font-medium hover:bg-[#A05A45] transition-colors"><Ban className="w-4 h-4" strokeWidth={1.5} />Waive</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminFeeManagementPage() {
  const [fines, setFines] = useState<FineList[]>([]);
  const [users, setUsers] = useState<Map<string, UserList>>(new Map());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isWaiveOpen, setIsWaiveOpen] = useState(false);
  const [selectedFine, setSelectedFine] = useState<FineWithDetails | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [waiveReason, setWaiveReason] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [fineList, userList] = await Promise.all([
          api.get<FineList[]>(apiEndpoints.fines.list()),
          api.get<UserList[]>(apiEndpoints.users.list()),
        ]);
        setFines(fineList);
        setUsers(new Map(userList.map((u) => [u.id, u])));
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const finesWithDetails: FineWithDetails[] = useMemo(() => {
    return fines.map((fine) => {
      const user = users.get(fine.userId);
      return {
        ...fine,
        userName: user ? `${user.name} ${user.surname}` : "Unknown User",
        userEmail: user?.email ?? "",
      };
    });
  }, [fines, users]);

  const filteredFines = useMemo(() => {
    return finesWithDetails.filter((fine) => {
      const matchesSearch = searchQuery === "" || fine.userName.toLowerCase().includes(searchQuery.toLowerCase()) || fine.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "All" || (statusFilter === "Paid" && fine.paid) || (statusFilter === "Unpaid" && !fine.paid);
      const matchesType = typeFilter === "All" || fine.fineType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [finesWithDetails, searchQuery, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const unpaidFines = fines.filter((f) => !f.paid);
    const paidFines = fines.filter((f) => f.paid);
    return {
      totalFines: fines.length,
      unpaidCount: unpaidFines.length,
      unpaidAmount: unpaidFines.reduce((sum, f) => sum + f.amount, 0),
      paidAmount: paidFines.reduce((sum, f) => sum + f.amount, 0),
    };
  }, [fines]);

  const handleEditFine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFine) return;
    try {
      await api.put(apiEndpoints.fines.update(selectedFine.id), { amount: parseFloat(editAmount) });
      setFines((prev) => prev.map((f) => f.id === selectedFine.id ? { ...f, amount: parseFloat(editAmount) } : f));
      setIsEditOpen(false);
    } catch {
      // silently fail
    }
  };

  const handleWaiveFine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFine) return;
    try {
      await api.post(apiEndpoints.fines.waive(selectedFine.id));
      setFines((prev) => prev.map((f) => f.id === selectedFine.id ? { ...f, paid: true } : f));
      setIsWaiveOpen(false);
    } catch {
      // silently fail
    }
  };

  const clearFilters = () => { setSearchQuery(""); setStatusFilter("All"); setTypeFilter("All"); };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero backHref="/admin" backLabel="Back to Dashboard" title="Fee Override" description="Manage, modify, and waive user fines" badge={{ icon: Shield, text: "Admin", variant: "admin" }}
        stats={<><HeroStatCard icon={DollarSign} value={loading ? "—" : stats.totalFines} label="Total Fines" color="green" /><HeroStatCard icon={AlertCircle} value={loading ? "—" : stats.unpaidCount} label="Unpaid" color="red" /><HeroStatCard icon={DollarSign} value={loading ? "—" : `$${stats.unpaidAmount.toFixed(2)}`} label="Outstanding" color="red" /><HeroStatCard icon={CheckCircle} value={loading ? "—" : `$${stats.paidAmount.toFixed(2)}`} label="Collected" color="beige" /></>} />
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search by user..." showFilters={showFilters} onToggleFilters={() => setShowFilters(!showFilters)} onClear={clearFilters} hasFilters={searchQuery !== "" || statusFilter !== "All" || typeFilter !== "All"}>
          <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={[{ label: "All Fines", value: "All" }, { label: "Unpaid", value: "Unpaid" }, { label: "Paid", value: "Paid" }]} />
          <FilterSelect label="Type" value={typeFilter} onChange={setTypeFilter} options={[{ label: "All Types", value: "All" }, ...FINE_TYPES.map((t) => ({ label: t, value: t }))]} />
        </FilterToolbar>
        <SectionHeader title={loading ? "Loading…" : `Fines (${filteredFines.length})`} icon={DollarSign} />
        {!loading && filteredFines.length === 0 ? (
          <EmptyState icon={CheckCircle} title="No fines found" description="All fines have been paid or waived." action={<button onClick={clearFilters} className="px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all">Clear Filters</button>} />
        ) : (
          <div className="space-y-4">
            {filteredFines.map((fine) => (
              <FineRow key={fine.id} fine={fine} onWaive={(f) => { setSelectedFine(f); setWaiveReason(""); setIsWaiveOpen(true); }} onEdit={(f) => { setSelectedFine(f); setEditAmount(f.amount.toString()); setIsEditOpen(true); }} />
            ))}
          </div>
        )}
      </div>
      <ModalForm isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Fine" onSubmit={handleEditFine} submitLabel="Save Changes">
        <div className="bg-[#F9F8F4] rounded-2xl p-4"><p className="text-sm text-[#2D3A31]">{selectedFine?.userName}</p></div>
        <input type="number" step="0.01" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
      </ModalForm>
      <ModalForm isOpen={isWaiveOpen} onClose={() => setIsWaiveOpen(false)} title="Waive Fine" onSubmit={handleWaiveFine} submitLabel="Waive Fine">
        <div className="text-center p-4 bg-[#F9F8F4] rounded-2xl"><p className="text-3xl font-bold text-[#C27B66]">${selectedFine?.amount.toFixed(2)}</p></div>
        <textarea value={waiveReason} onChange={(e) => setWaiveReason(e.target.value)} placeholder="Reason for waiver..." rows={3} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 resize-none" required />
      </ModalForm>
    </main>
  );
}
