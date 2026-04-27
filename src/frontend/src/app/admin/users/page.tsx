"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiGet, apiPatch, apiPost, apiPut } from "@/lib/api/fetch";
import {
  Users,
  Plus,
  Shield,
  UserCheck,
  UserX,
  ShieldCheck,
  Briefcase,
  User as UserIcon,
  PencilLine,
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

interface UserEditFormState {
  id: Guid;
  name: string;
  surname: string;
  email: string;
  role: string;
  userBanned: boolean;
}

const roleConfig: Record<string, { icon: typeof UserIcon; color: string; label: string }> = {
  Customer: { icon: UserIcon, color: "bg-[#8C9A84]/10 text-[#8C9A84]", label: "Customer" },
  Employee: { icon: Briefcase, color: "bg-blue-100 text-blue-700", label: "Employee" },
  Admin: { icon: ShieldCheck, color: "bg-[#C27B66]/10 text-[#C27B66]", label: "Admin" },
};

function normalizeRoles(roles: string[]) {
  return roles.length > 0 ? roles : ["Customer"];
}

function getPrimaryRole(user: Pick<UserDto, "roles">) {
  return normalizeRoles(user.roles)[0];
}

function UserCard({
  user,
  onEdit,
}: {
  user: UserWithStatsDto;
  onEdit: (user: UserWithStatsDto) => void;
}) {
  const primaryRole = getPrimaryRole(user);
  const roleStyle = roleConfig[primaryRole] ?? roleConfig.Customer;
  const RoleIcon = roleStyle.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit(user)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onEdit(user);
        }
      }}
      className={`bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-md cursor-pointer ${
        user.userBanned ? "border-[#C27B66]/50" : "border-[#E6E2DA]"
      }`}
    >
      <div className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

            <div className="min-w-0 flex-1">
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[420px]">
            <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 text-center">
              <p className="font-bold text-[#2D3A31]">{user.activeBorrows}</p>
              <p className="text-xs text-[#A89F91]">Active loans</p>
            </div>
            <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 text-center">
              <p className={`font-bold ${user.overdueBorrows > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                {user.overdueBorrows}
              </p>
              <p className="text-xs text-[#A89F91]">Overdue loans</p>
            </div>
            <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 text-center">
              <p className="font-bold text-[#2D3A31]">{user.totalBorrows}</p>
              <p className="text-xs text-[#A89F91]">All loans</p>
            </div>
            <div className="rounded-2xl bg-[#F9F8F4] px-4 py-3 text-center">
              <p className={`font-bold ${user.unpaidAmount > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                ${user.unpaidAmount.toFixed(2)}
              </p>
              <p className="text-xs text-[#A89F91]">Unpaid balance</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(user);
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
            >
              <PencilLine className="w-4 h-4" strokeWidth={1.5} />
              Edit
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
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStatsDto | null>(null);
  const [newUser, setNewUser] = useState({ name: "", surname: "", email: "", password: "", role: "Customer" });
  const [editUser, setEditUser] = useState<UserEditFormState | null>(null);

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
          roles: normalizeRoles(user.roles),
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

      const defaultRole = data.find((role) => role.name === "Customer")?.name ?? data[0]?.name ?? "Customer";
      setNewUser((prev) => ({ ...prev, role: prev.role || defaultRole }));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void fetchRoles();
    void fetchUsers();
  }, [fetchRoles, fetchUsers]);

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

      const matchesRole = roleFilter === "All" || normalizeRoles(user.roles).includes(roleFilter);

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const stats = useMemo(() => {
    const activeUsers = users.filter((user) => !user.userBanned).length;
    const bannedUsers = users.filter((user) => user.userBanned).length;
    const admins = users.filter((user) => normalizeRoles(user.roles).includes("Admin")).length;
    return { totalUsers: users.length, activeUsers, bannedUsers, admins };
  }, [users]);

  const roleOptions = useMemo(
    () => [{ label: "All Roles", value: "All" }, ...roles.map((role) => ({ label: role.name, value: role.name }))],
    [roles],
  );

  const openEditModal = (user: UserWithStatsDto) => {
    const primaryRole = getPrimaryRole(user);
    setSelectedUser(user);
    setEditUser({
      id: user.id,
      name: user.name,
      surname: user.surname,
      email: user.email ?? "",
      role: primaryRole,
      userBanned: user.userBanned,
    });
    setIsEditOpen(true);
  };

  const handleCreateUser = async () => {
    try {
      const created = await apiPost<UserDto>("/api/users", {
        name: newUser.name,
        surname: newUser.surname,
        email: newUser.email,
        password: newUser.password,
      });

      if (newUser.role !== "Customer") {
        await apiPut<UserDto>(`/api/users/${created.id}/roles`, {
          userId: created.id,
          role: newUser.role,
        });
      }

      setNewUser({ name: "", surname: "", email: "", password: "", role: "Customer" });
      setIsCreateOpen(false);
      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create user");
    }
  };

  const handleSaveUser = async () => {
    if (!selectedUser || !editUser) return;

    try {
      await apiPatch<UserDto>(`/api/users/${selectedUser.id}`, {
        id: editUser.id,
        name: editUser.name,
        surname: editUser.surname,
        email: editUser.email,
      });

      const currentRole = getPrimaryRole(selectedUser);
      if (editUser.role !== currentRole) {
        await apiPut<UserDto>(`/api/users/${selectedUser.id}/roles`, {
          userId: selectedUser.id,
          role: editUser.role,
        });
      }

      if (editUser.userBanned !== selectedUser.userBanned) {
        await apiPost<UserDto>(
          `/api/users/${selectedUser.id}/${editUser.userBanned ? "ban" : "unban"}`,
        );
      }

      setIsEditOpen(false);
      setSelectedUser(null);
      setEditUser(null);
      await fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update user");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setRoleFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/admin"
        backLabel="Back to Dashboard"
        title="User Management"
        description="Click a user to edit account details, review roles, and monitor account health"
        badge={{ icon: Shield, text: "Admin", variant: "admin" }}
        stats={
          <>
            <HeroStatCard icon={Users} value={stats.totalUsers} label="Total Users" color="green" />
            <HeroStatCard icon={UserCheck} value={stats.activeUsers} label="Active Accounts" color="beige" />
            <HeroStatCard icon={UserX} value={stats.bannedUsers} label="Banned Accounts" color="red" />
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
                    onEdit={openEditModal}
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
        onSubmit={(event) => {
          event.preventDefault();
          void handleCreateUser();
        }}
        submitLabel="Create User"
      >
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="First Name"
            value={newUser.name}
            onChange={(event) => setNewUser({ ...newUser, name: event.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            required
          />
          <input
            type="text"
            placeholder="Last Name"
            value={newUser.surname}
            onChange={(event) => setNewUser({ ...newUser, surname: event.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            required
          />
        </div>
        <input
          type="email"
          placeholder="Email"
          value={newUser.email}
          onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={newUser.password}
          onChange={(event) => setNewUser({ ...newUser, password: event.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        />
        <select
          value={newUser.role}
          onChange={(event) => setNewUser({ ...newUser, role: event.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
          required
        >
          {roles.map((role) => (
            <option key={role.id} value={role.name}>
              {role.name}
            </option>
          ))}
        </select>
      </ModalForm>

      <ModalForm
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditUser(null);
          setSelectedUser(null);
        }}
        title={`Edit User - ${selectedUser?.name ?? ""} ${selectedUser?.surname ?? ""}`}
        onSubmit={(event) => {
          event.preventDefault();
          void handleSaveUser();
        }}
        submitLabel="Save User"
        size="lg"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#2D3A31]">First name</label>
            <input
              type="text"
              value={editUser?.name ?? ""}
              onChange={(event) =>
                setEditUser((prev) => (prev ? { ...prev, name: event.target.value } : prev))
              }
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#2D3A31]">Last name</label>
            <input
              type="text"
              value={editUser?.surname ?? ""}
              onChange={(event) =>
                setEditUser((prev) => (prev ? { ...prev, surname: event.target.value } : prev))
              }
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#2D3A31]">Email address</label>
          <input
            type="email"
            value={editUser?.email ?? ""}
            onChange={(event) =>
              setEditUser((prev) => (prev ? { ...prev, email: event.target.value } : prev))
            }
            className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#2D3A31]">Role</label>
            <select
              value={editUser?.role ?? "Customer"}
              onChange={(event) =>
                setEditUser((prev) => (prev ? { ...prev, role: event.target.value } : prev))
              }
              className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[#2D3A31]">Account status</label>
            <button
              type="button"
              onClick={() =>
                setEditUser((prev) => (prev ? { ...prev, userBanned: !prev.userBanned } : prev))
              }
              className={`w-full rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                editUser?.userBanned
                  ? "bg-[#C27B66] text-white hover:bg-[#A05A45]"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {editUser?.userBanned ? "Banned: click to unban" : "Active: click to ban"}
            </button>
          </div>
        </div>
      </ModalForm>
    </main>
  );
}
