"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiGet, apiPost, apiPut } from "@/lib/api/fetch";
import {
  Users,
  Plus,
  Shield,
  UserCheck,
  UserX,
  Ban,
  CheckCircle,
  DollarSign,
  ShieldCheck,
  Briefcase,
  User as UserIcon,
} from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import { ModalForm } from "@/components/ui/Modal";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";

type Guid = string;

interface UserDto {
  id: Guid;
  name: string;
  surname: string;
  email: string | null;
  userBanned: boolean;
  roles: string[];
}

interface BorrowDto {
  id: Guid;
  userId: Guid;
  dueDate: string;
  borrowState: string;
}

interface FineDto {
  id: Guid;
  borrowId: Guid;
  userId: Guid;
  amount: number;
  paid: boolean;
}

interface UserWithStatsDto extends UserDto {
  activeBorrows: number;
  totalBorrows: number;
  overdueBorrows: number;
  unpaidFines: number;
  unpaidAmount: number;
}

interface RoleDto {
  id: Guid;
  name: string;
}

const roleConfig: Record<string, { icon: typeof UserIcon; color: string; label: string }> = {
  Customer: { icon: UserIcon, color: "bg-[#8C9A84]/10 text-[#8C9A84]", label: "Customer" },
  Employee: { icon: Briefcase, color: "bg-blue-100 text-blue-700", label: "Employee" },
  Admin: { icon: ShieldCheck, color: "bg-[#C27B66]/10 text-[#C27B66]", label: "Admin" },
};

function UserCard({
  user,
  onToggleBan,
  onAddFine,
  onChangeRole,
}: {
  user: UserWithStatsDto;
  onToggleBan: (id: string) => void;
  onAddFine: (user: UserWithStatsDto) => void;
  onChangeRole: (user: UserWithStatsDto) => void;
}) {
  const primaryRole = user.roles[0] ?? "Customer";
  const roleStyle = roleConfig[primaryRole] ?? roleConfig.Customer;
  const RoleIcon = roleStyle.icon;

  return (
    <div
      className={`bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-md ${
        user.userBanned ? "border-[#C27B66]/50" : "border-[#E6E2DA]"
      }`}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                user.userBanned ? "bg-[#C27B66]/10" : "bg-[#8C9A84]/10"
              }`}
            >
              <Users
                className={`w-6 h-6 ${user.userBanned ? "text-[#C27B66]" : "text-[#8C9A84]"}`}
                strokeWidth={1.5}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-[#2D3A31]">
                  {user.name} {user.surname}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${roleStyle.color}`}
                >
                  <RoleIcon className="w-3 h-3" strokeWidth={1.5} />
                  {roleStyle.label}
                </span>
                {user.userBanned && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">
                    Banned
                  </span>
                )}
              </div>
              <p className="text-sm text-[#A89F91] truncate">{user.email ?? "No email"}</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-bold text-[#2D3A31]">{user.activeBorrows}</p>
              <p className="text-xs text-[#A89F91]">Active</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-[#2D3A31]">{user.totalBorrows}</p>
              <p className="text-xs text-[#A89F91]">Total</p>
            </div>
            <div className="text-center">
              <p className={`font-bold ${user.unpaidAmount > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                ${user.unpaidAmount.toFixed(2)}
              </p>
              <p className="text-xs text-[#A89F91]">Fines</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onChangeRole(user)}
              className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"
              title="Change Role"
            >
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => onAddFine(user)}
              className="p-2 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors"
              title="Add Fine"
            >
              <DollarSign className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => onToggleBan(user.id)}
              className={`p-2 rounded-full transition-colors ${
                user.userBanned ? "text-green-600 hover:bg-green-50" : "text-[#C27B66] hover:bg-[#C27B66]/10"
              }`}
              title={user.userBanned ? "Unban" : "Ban"}
            >
              {user.userBanned ? (
                <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Ban className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminUserManagementPage() {
  const [users, setUsers] = useState<UserWithStatsDto[]>([]);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFineOpen, setIsFineOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStatsDto | null>(null);
  const [newUser, setNewUser] = useState({ name: "", surname: "", email: "", password: "", role: "" });
  const [newFine, setNewFine] = useState({ amount: "", type: "LateFee", description: "", borrowId: "" });
  const [newRole, setNewRole] = useState("Customer");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const [usersData, borrowsData, finesData] = await Promise.all([
        apiGet<UserDto[]>("/api/users"),
        apiGet<BorrowDto[]>("/api/borrows"),
        apiGet<FineDto[]>("/api/fines"),
      ]);

      const mappedUsers = usersData.map((user) => {
        const userBorrows = borrowsData.filter((borrow) => borrow.userId === user.id);
        const activeBorrows = userBorrows.filter((borrow) => borrow.borrowState === "Active");
        const overdueBorrows = activeBorrows.filter((borrow) => new Date(borrow.dueDate) < new Date());
        const userFines = finesData.filter((fine) => fine.userId === user.id);
        const unpaidFines = userFines.filter((fine) => !fine.paid);

        return {
          ...user,
          activeBorrows: activeBorrows.length,
          totalBorrows: userBorrows.length,
          overdueBorrows: overdueBorrows.length,
          unpaidFines: unpaidFines.length,
          unpaidAmount: unpaidFines.reduce((sum, fine) => sum + fine.amount, 0),
        };
      });

      setUsers(mappedUsers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const data = await apiGet<RoleDto[]>("/api/roles");
      setRoles(data);

      if (data.length > 0) {
        setNewUser((prev) => ({ ...prev, role: prev.role || data[0].name }));
        setNewRole((prev) => prev || data[0].name);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void fetchRoles();
    void fetchUsers();
  }, [fetchRoles, fetchUsers]);

  const availableRoleOptionsForSelectedUser = useMemo(() => {
    if (!selectedUser) {
      return roles;
    }

    const selectedUserRole = selectedUser.roles[0] ?? "Customer";
    if (selectedUserRole === "Admin") {
      return roles;
    }

    return roles.filter((role) => role.name === "Customer" || role.name === "Employee");
  }, [roles, selectedUser]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const normalizedSearch = searchQuery.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch === "" ||
        user.name.toLowerCase().includes(normalizedSearch) ||
        user.surname.toLowerCase().includes(normalizedSearch) ||
        (user.email ?? "").toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && !user.userBanned) ||
        (statusFilter === "Banned" && user.userBanned);

      const matchesRole = roleFilter === "All" || user.roles.includes(roleFilter);

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const stats = useMemo(() => {
    const activeUsers = users.filter((u) => !u.userBanned).length;
    const bannedUsers = users.filter((u) => u.userBanned).length;
    const admins = users.filter((u) => u.roles.includes("Admin")).length;
    return { totalUsers: users.length, activeUsers, bannedUsers, admins };
  }, [users]);

  const handleCreateUser = async () => {
    try {
      const created = await apiPost<UserDto>("/api/users", {
        name: newUser.name,
        surname: newUser.surname,
        email: newUser.email,
        password: newUser.password,
      });

      if (newUser.role && newUser.role !== "Customer") {
        await apiPut<UserDto>(`/api/users/${created.id}/roles`, {
          userId: created.id,
          role: newUser.role,
        });
      }

      setNewUser({ name: "", surname: "", email: "", password: "", role: roles[0]?.name ?? "Customer" });
      setIsCreateOpen(false);
      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create user");
    }
  };

  const handleToggleBan = async (userId: string) => {
    try {
      const user = users.find((u) => u.id === userId);
      if (!user) return;

      if (user.userBanned) {
        await apiPost<UserDto>(`/api/users/${userId}/unban`);
      } else {
        await apiPost<UserDto>(`/api/users/${userId}/ban`);
      }

      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update ban status");
    }
  };

  const handleChangeRole = async () => {
    if (!selectedUser) return;
    if (!availableRoleOptionsForSelectedUser.some((role) => role.name === newRole)) return;

    try {
      await apiPut<UserDto>(`/api/users/${selectedUser.id}/roles`, {
        userId: selectedUser.id,
        role: newRole,
      });
      setIsRoleOpen(false);
      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to change role");
    }
  };

  const handleAddFine = async () => {
    if (!selectedUser) return;

    try {
      await apiPost("/api/fines", {
        borrowId: newFine.borrowId,
        amount: parseFloat(newFine.amount),
        fineType: newFine.type,
        description: newFine.description || undefined,
      });
      setNewFine({ amount: "", type: "LateFee", description: "", borrowId: "" });
      setIsFineOpen(false);
      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add fine");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setRoleFilter("All");
  };

  const roleOptions = [{ label: "All Roles", value: "All" }, ...roles.map((r) => ({ label: r.name, value: r.name }))];

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/admin"
        backLabel="Back to Dashboard"
        title="User Management"
        description="Create, manage, and monitor user accounts"
        badge={{ icon: Shield, text: "Admin", variant: "admin" }}
        stats={
          <>
            <HeroStatCard icon={Users} value={stats.totalUsers} label="Total Users" color="green" />
            <HeroStatCard icon={UserCheck} value={stats.activeUsers} label="Active" color="beige" />
            <HeroStatCard icon={UserX} value={stats.bannedUsers} label="Banned" color="red" />
            <HeroStatCard icon={ShieldCheck} value={stats.admins} label="Admins" color="orange" />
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
          hasFilters={searchQuery !== "" || statusFilter !== "All" || roleFilter !== "All"}
          actionButton={
            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-2 px-5 py-3 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Create User
            </button>
          }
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
          <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter} options={roleOptions} />
        </FilterToolbar>

        {loading && <div className="text-[#A89F91] py-8">Loading users...</div>}
        {error && <div className="text-[#C27B66] py-8">{error}</div>}

        {!loading && !error && (
          <>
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
                  <UserCard
                    key={user.id}
                    user={user}
                    onToggleBan={handleToggleBan}
                    onAddFine={(currentUser) => {
                      setSelectedUser(currentUser);
                      setIsFineOpen(true);
                    }}
                    onChangeRole={(currentUser) => {
                      const currentUserRole = currentUser.roles[0] ?? "Customer";
                      const allowedRoles =
                        currentUserRole === "Admin"
                          ? roles
                          : roles.filter((role) => role.name === "Customer" || role.name === "Employee");

                      setSelectedUser(currentUser);
                      setNewRole(
                        allowedRoles.find((role) => role.name === currentUserRole)?.name ??
                          allowedRoles[0]?.name ??
                          "Customer",
                      );
                      setIsRoleOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ModalForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New User"
        onSubmit={(e) => {
          e.preventDefault();
          void handleCreateUser();
        }}
        submitLabel="Create User"
      >
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="First Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            required
          />
          <input
            type="text"
            placeholder="Last Name"
            value={newUser.surname}
            onChange={(e) => setNewUser({ ...newUser, surname: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            required
          />
        </div>
        <input
          type="email"
          placeholder="Email"
          value={newUser.email}
          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={newUser.password}
          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <select
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        >
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>
      </ModalForm>

      <ModalForm
        isOpen={isRoleOpen}
        onClose={() => setIsRoleOpen(false)}
        title={`Change Role - ${selectedUser?.name ?? ""} ${selectedUser?.surname ?? ""}`}
        onSubmit={(e) => {
          e.preventDefault();
          void handleChangeRole();
        }}
        submitLabel="Change Role"
      >
        <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
          <p className="text-sm text-[#A89F91]">Current Role</p>
          <p className="text-xl font-bold text-[#2D3A31]">{selectedUser?.roles[0] ?? "Customer"}</p>
        </div>
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
        >
          {availableRoleOptionsForSelectedUser.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>
      </ModalForm>

      <ModalForm
        isOpen={isFineOpen}
        onClose={() => setIsFineOpen(false)}
        title={`Add Fine - ${selectedUser?.name ?? ""} ${selectedUser?.surname ?? ""}`}
        onSubmit={(e) => {
          e.preventDefault();
          void handleAddFine();
        }}
        submitLabel="Add Fine"
      >
        <input
          type="text"
          placeholder="Borrow ID"
          value={newFine.borrowId}
          onChange={(e) => setNewFine({ ...newFine, borrowId: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount ($)"
          value={newFine.amount}
          onChange={(e) => setNewFine({ ...newFine, amount: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <select
          value={newFine.type}
          onChange={(e) => setNewFine({ ...newFine, type: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
        >
          {["LateFee", "DamageFee", "LostItem", "Other"].map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <textarea
          value={newFine.description}
          onChange={(e) => setNewFine({ ...newFine, description: e.target.value })}
          placeholder="Description (optional)"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 resize-none"
        />
      </ModalForm>
    </main>
  );
}
