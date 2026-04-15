"use client";

import { useState, useMemo } from "react";
import { mockUsers, mockBorrows, mockFines, mockPhysicalCopies, getTitleById, BorrowState } from "@/lib/mockData";
import { Users, Search, UserCheck, UserX, BookOpen, DollarSign } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { UserWithStats, BorrowWithDetails } from "./components/types";
import { UserCard } from "./components/UserCard";
import { UserDetailsModal } from "./components/UserDetailsModal";

export default function EmployeeUserManagementPage() {
  const [borrows, setBorrows] = useState(mockBorrows);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const usersWithStats: UserWithStats[] = useMemo(() => {
    return mockUsers.map((user) => {
      const userBorrows = borrows.filter((b) => b.userId === user.id);
      const userFines = mockFines.filter((f) => {
        const fineBorrow = borrows.find((b) => b.id === f.borrowId);
        return fineBorrow?.userId === user.id;
      });
      const activeBorrows = userBorrows.filter((b) => b.borrowState === BorrowState.ACTIVE);
      const overdueBorrows = activeBorrows.filter((b) => new Date(b.dueDate) < new Date());

      return {
        ...user,
        activeBorrows: activeBorrows.length,
        totalBorrows: userBorrows.length,
        totalFines: userFines.reduce((sum, f) => sum + f.amount, 0),
        unpaidFines: userFines.filter((f) => !f.paid).length,
        overdueBorrows: overdueBorrows.length,
      };
    });
  }, [borrows]);

  const filteredUsers = useMemo(() => {
    return usersWithStats.filter((user) => {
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
  }, [usersWithStats, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const activeUsers = mockUsers.filter((u) => !u.userBanned).length;
    const bannedUsers = mockUsers.filter((u) => u.userBanned).length;
    const totalBorrows = borrows.length;
    const totalFines = mockFines.filter((f) => !f.paid).reduce((sum, f) => sum + f.amount, 0);
    return { totalUsers: mockUsers.length, activeUsers, bannedUsers, totalBorrows, totalFines };
  }, [borrows]);

  const selectedUserBorrows: BorrowWithDetails[] = useMemo(() => {
    if (!selectedUser) return [];
    return borrows
      .filter((b) => b.userId === selectedUser.id)
      .map((borrow) => {
        const copy = mockPhysicalCopies.find((c) => c.evidenceIdentifier === borrow.copyEvidenceIdentifier);
        const title = copy ? getTitleById(copy.titleId) : null;
        const isOverdue = borrow.borrowState === "Active" && new Date(borrow.dueDate) < new Date();
        const daysRemaining = Math.ceil(
          (new Date(borrow.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );

        return {
          id: borrow.id,
          titleName: title?.title || "Unknown Title",
          copyId: borrow.copyEvidenceIdentifier.slice(-8),
          isOverdue,
          daysRemaining,
          borrowState: borrow.borrowState,
          dueDate: borrow.dueDate,
          borrowTimeStamp: borrow.borrowTimeStamp,
        };
      });
  }, [selectedUser, borrows]);

  const handleReturnBook = (borrowId: number) => {
    setBorrows(borrows.map((b) => (b.id === borrowId ? { ...b, borrowState: BorrowState.RETURNED } : b)));
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  const openDetailsModal = (user: UserWithStats) => {
    setSelectedUser(user);
    setIsDetailsModalOpen(true);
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
            <HeroStatCard icon={DollarSign} value={`$${stats.totalFines.toFixed(2)}`} label="Outstanding" color="orange" />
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

        <SectionHeader title={`Users (${filteredUsers.length})`} icon={Users} />

        {filteredUsers.length === 0 ? (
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
        }}
        user={selectedUser}
        borrows={selectedUserBorrows}
        onReturnBook={handleReturnBook}
      />
    </main>
  );
}
