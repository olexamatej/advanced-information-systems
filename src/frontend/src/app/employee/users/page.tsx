"use client";

import { useState, useEffect, useMemo } from "react";
import { Users, UserCheck, UserX, DollarSign } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { UserWithStats, BorrowWithDetails } from "./components/types";
import { UserCard } from "./components/UserCard";
import { UserDetailsModal } from "./components/UserDetailsModal";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { UserList, BorrowList, BorrowDetail } from "@/lib/api/types";

function toUserWithStats(u: UserList): UserWithStats {
  return { ...u, activeBorrows: 0, totalBorrows: 0, totalFines: 0, unpaidFines: 0, overdueBorrows: 0 };
}

export default function EmployeeUserManagementPage() {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedUserBorrows, setSelectedUserBorrows] = useState<BorrowWithDetails[]>([]);
  const [loadingBorrows, setLoadingBorrows] = useState(false);

  useEffect(() => {
    api
      .get<UserList[]>(apiEndpoints.users.list())
      .then((list) => setUsers(list.map(toUserWithStats)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        searchQuery === "" ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.surname.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && !user.userBanned) ||
        (statusFilter === "Banned" && user.userBanned);
      return matchesSearch && matchesStatus;
    });
  }, [users, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const activeUsers = users.filter((u) => !u.userBanned).length;
    const bannedUsers = users.filter((u) => u.userBanned).length;
    return { totalUsers: users.length, activeUsers, bannedUsers };
  }, [users]);

  const openDetailsModal = async (user: UserWithStats) => {
    setSelectedUser(user);
    setIsDetailsModalOpen(true);
    setLoadingBorrows(true);
    try {
      const borrowList = await api.get<BorrowList[]>(apiEndpoints.users.borrows(user.id));
      const details = await Promise.all(
        borrowList.map((b) => api.get<BorrowDetail>(apiEndpoints.borrows.detail(b.id)))
      );
      const borrows: BorrowWithDetails[] = details.map((b) => {
        const isOverdue = b.borrowState === "Overdue" || new Date(b.dueDate) < new Date();
        const daysRemaining = Math.ceil((new Date(b.dueDate).getTime() - Date.now()) / 86400000);
        return {
          id: b.id,
          titleName: b.physicalCopy?.titleName ?? "Unknown Title",
          copyId: b.physicalCopy?.evidenceIdentifier ?? b.physicalCopy?.id ?? "—",
          isOverdue,
          daysRemaining,
          borrowState: b.borrowState,
          dueDate: b.dueDate,
          borrowTimeStamp: b.borrowTimeStamp,
        };
      });
      setSelectedUserBorrows(borrows);
    } catch {
      setSelectedUserBorrows([]);
    } finally {
      setLoadingBorrows(false);
    }
  };

  const handleReturnBook = async (borrowId: string) => {
    try {
      await api.post(apiEndpoints.borrows.returnBorrow(borrowId), { returnState: "ReturnedOnTime" });
      setSelectedUserBorrows((prev) =>
        prev.map((b) => (b.id === borrowId ? { ...b, borrowState: "Returned" } : b))
      );
    } catch {
      // silently fail
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/employee"
        backLabel="Back to Dashboard"
        title="User Management"
        description="View users, their borrows, and manage accounts"
        badge={{ icon: Users, text: "Staff Portal" }}
        stats={
          <>
            <HeroStatCard icon={Users} value={stats.totalUsers} label="Total Users" color="green" />
            <HeroStatCard icon={UserCheck} value={stats.activeUsers} label="Active" color="beige" />
            <HeroStatCard icon={UserX} value={stats.bannedUsers} label="Banned" color="red" />
            <HeroStatCard icon={DollarSign} value="—" label="Outstanding" color="orange" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by name or email..."
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onClear={clearFilters}
          hasFilters={searchQuery !== "" || statusFilter !== "All"}
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All Users", value: "All" },
              { label: "Active", value: "Active" },
              { label: "Banned", value: "Banned" },
            ]}
          />
        </FilterToolbar>

        <SectionHeader
          title={loading ? "Loading…" : `Users (${filteredUsers.length})`}
          icon={Users}
        />

        {!loading && filteredUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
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
            {filteredUsers.map((user) => (
              <UserCard key={user.id} user={user} onView={openDetailsModal} />
            ))}
          </div>
        )}
      </div>

      <UserDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedUser(null);
          setSelectedUserBorrows([]);
        }}
        user={selectedUser}
        borrows={loadingBorrows ? [] : selectedUserBorrows}
        onReturnBook={handleReturnBook}
      />
    </main>
  );
}
