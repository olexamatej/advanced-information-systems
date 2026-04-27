"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Users, UserCheck, UserX, BookOpen, DollarSign } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { apiGet } from "@/lib/api/fetch";
import { UserWithStats } from "./components/types";
import { UserCard } from "./components/UserCard";
import { UserDetailsModal } from "./components/UserDetailsModal";

interface UserDto {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
}

interface BorrowDto {
  id: string;
  userId: string;
  physicalCopyId: string;
  borrowTimeStamp: string;
  dueDate: string;
  borrowState: string;
  returnState: string;
}

interface FineDto {
  id: string;
  borrowId: string;
  userId: string;
  amount: number;
  paid: boolean;
}

function normalizeRoles(roles: string[]) {
  return roles.length > 0 ? roles : ["Customer"];
}

export default function EmployeeUserManagementPage() {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, borrowsRes, finesRes] = await Promise.all([
        apiGet<UserDto[]>("/api/users"),
        apiGet<BorrowDto[]>("/api/borrows"),
        apiGet<FineDto[]>("/api/fines"),
      ]);

      const mapped = usersRes.map((user) => {
        const userBorrows = borrowsRes.filter((b) => b.userId === user.id);
        const userFines = finesRes.filter((f) => f.userId === user.id);
        const activeBorrows = userBorrows.filter((b) => b.borrowState === "Active");
        const overdueBorrows = activeBorrows.filter((b) => new Date(b.dueDate) < new Date());

        return {
          ...user,
          roles: normalizeRoles(user.roles),
          activeBorrows: activeBorrows.length,
          totalBorrows: userBorrows.length,
          totalFines: userFines.reduce((sum, f) => sum + f.amount, 0),
          unpaidFines: userFines.filter((f) => !f.paid).length,
          overdueBorrows: overdueBorrows.length,
        };
      });

      setUsers(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
    const totalBorrows = users.reduce((sum, u) => sum + u.totalBorrows, 0);
    const totalFines = users.reduce((sum, u) => sum + u.totalFines, 0);
    return { totalUsers: users.length, activeUsers, bannedUsers, totalBorrows, totalFines };
  }, [users]);

  const handleUpdateUser = (updated: UserWithStats) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    setSelectedUser(updated);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  const openDetailsModal = (user: UserWithStats) => {
    setSelectedUser(user);
    setIsDetailsModalOpen(true);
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
        backHref="/employee"
        backLabel="Back to Dashboard"
        title="User Management"
        description="View users, inspect their borrows, and manage account fines"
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
        onUpdateUser={handleUpdateUser}
      />
    </main>
  );
}
