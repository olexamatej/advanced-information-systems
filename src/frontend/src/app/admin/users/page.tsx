"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Users, Plus, Shield, UserCheck, UserX, Ban, CheckCircle, DollarSign,
  ShieldCheck, Briefcase, User as UserIcon,
} from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import { ModalForm } from "@/components/ui/Modal";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { UserList } from "@/lib/api/types";

const ROLES = ["Customer", "Employee", "Admin"] as const;
type Role = (typeof ROLES)[number];

const roleConfig: Record<Role, { icon: React.ElementType; color: string; label: string }> = {
  Customer: { icon: UserIcon, color: "bg-[#8C9A84]/10 text-[#8C9A84]", label: "Customer" },
  Employee: { icon: Briefcase, color: "bg-blue-100 text-blue-700", label: "Employee" },
  Admin: { icon: ShieldCheck, color: "bg-[#C27B66]/10 text-[#C27B66]", label: "Admin" },
};

function UserCard({
  user,
  onToggleBan,
  onChangeRole,
}: {
  user: UserList;
  onToggleBan: (id: string) => void;
  onChangeRole: (user: UserList) => void;
}) {
  const primaryRole = (user.roles.find((r) => r === "Admin" || r === "Employee") ?? "Customer") as Role;
  const roleStyle = roleConfig[primaryRole];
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
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${roleStyle.color}`}>
                  <RoleIcon className="w-3 h-3" strokeWidth={1.5} />
                  {roleStyle.label}
                </span>
                {user.userBanned && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">
                    Banned
                  </span>
                )}
              </div>
              <p className="text-sm text-[#A89F91] truncate">{user.email}</p>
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
              onClick={() => onToggleBan(user.id)}
              className={`p-2 rounded-full transition-colors ${
                user.userBanned
                  ? "text-green-600 hover:bg-green-50"
                  : "text-[#C27B66] hover:bg-[#C27B66]/10"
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
  const [users, setUsers] = useState<UserList[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserList | null>(null);
  const [newUser, setNewUser] = useState({ name: "", surname: "", email: "", password: "" });
  const [newRole, setNewRole] = useState<Role>("Customer");

  useEffect(() => {
    libraryApi.users
      .list()
      .then(setUsers)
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
      const matchesRole =
        roleFilter === "All" || user.roles.includes(roleFilter);
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const stats = useMemo(() => {
    const activeUsers = users.filter((u) => !u.userBanned).length;
    const bannedUsers = users.filter((u) => u.userBanned).length;
    const admins = users.filter((u) => u.roles.includes("Admin")).length;
    return { totalUsers: users.length, activeUsers, bannedUsers, admins };
  }, [users]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.post<UserList>(apiEndpoints.users.create, newUser);
      setUsers((prev) => [...prev, created]);
      setNewUser({ name: "", surname: "", email: "", password: "" });
      setIsCreateOpen(false);
    } catch {
      // silently fail
    }
  };

  const handleToggleBan = async (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    try {
      if (user.userBanned) {
        await api.post(apiEndpoints.users.unban(userId));
      } else {
        await api.post(apiEndpoints.users.ban(userId));
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, userBanned: !u.userBanned } : u))
      );
    } catch {
      // silently fail
    }
  };

  const handleChangeRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      await api.put(apiEndpoints.users.roles(selectedUser.id), { roleNames: [newRole] });
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? { ...u, roles: [newRole] } : u))
      );
      setIsRoleOpen(false);
    } catch {
      // silently fail
    }
  };

  const clearFilters = () => { setSearchQuery(""); setStatusFilter("All"); setRoleFilter("All"); };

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
          <FilterSelect
            label="Role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { label: "All Roles", value: "All" },
              ...ROLES.map((r) => ({ label: r, value: r })),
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
              <UserCard
                key={user.id}
                user={user}
                onToggleBan={handleToggleBan}
                onChangeRole={(u) => { setSelectedUser(u); setNewRole((u.roles[0] as Role) ?? "Customer"); setIsRoleOpen(true); }}
              />
            ))}
          </div>
        )}
      </div>

      <ModalForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New User"
        onSubmit={handleCreateUser}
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
      </ModalForm>

      <ModalForm
        isOpen={isRoleOpen}
        onClose={() => setIsRoleOpen(false)}
        title={`Change Role — ${selectedUser?.name} ${selectedUser?.surname}`}
        onSubmit={handleChangeRole}
        submitLabel="Change Role"
      >
        <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
          <p className="text-sm text-[#A89F91]">Current Roles</p>
          <p className="text-xl font-bold text-[#2D3A31]">
            {selectedUser?.roles.join(", ") ?? "—"}
          </p>
        </div>
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value as Role)}
          className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
        >
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </ModalForm>
    </main>
  );
}
