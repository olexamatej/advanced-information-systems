"use client";

import { useState, useMemo } from "react";
import { mockUsers, mockBorrows, mockFines, BorrowState, FineType, User, Fine, UserRole } from "@/lib/mockData";
import { Users, Search, Plus, Shield, UserCheck, UserX, Ban, CheckCircle, DollarSign, BookOpen, ShieldCheck, Briefcase, User as UserIcon } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { FilterToolbar, FilterSelect } from "@/components/ui/FilterToolbar";
import { ModalForm } from "@/components/ui/Modal";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";

interface UserWithStats extends User {
  activeBorrows: number;
  totalBorrows: number;
  totalFines: number;
  unpaidFines: number;
  unpaidAmount: number;
}

const roleConfig = {
  [UserRole.CUSTOMER]: { icon: UserIcon, color: "bg-[#8C9A84]/10 text-[#8C9A84]", label: "Customer" },
  [UserRole.EMPLOYEE]: { icon: Briefcase, color: "bg-blue-100 text-blue-700", label: "Employee" },
  [UserRole.ADMIN]: { icon: ShieldCheck, color: "bg-[#C27B66]/10 text-[#C27B66]", label: "Admin" },
};

function UserCard({ user, onToggleBan, onAddFine, onChangeRole }: { user: UserWithStats; onToggleBan: (id: number) => void; onAddFine: (user: UserWithStats) => void; onChangeRole: (user: UserWithStats) => void }) {
  const roleStyle = roleConfig[user.role];
  const RoleIcon = roleStyle.icon;

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-all hover:shadow-md ${user.userBanned ? "border-[#C27B66]/50" : "border-[#E6E2DA]"}`}>
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.userBanned ? "bg-[#C27B66]/10" : "bg-[#8C9A84]/10"}`}>
              <Users className={`w-6 h-6 ${user.userBanned ? "text-[#C27B66]" : "text-[#8C9A84]"}`} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-[#2D3A31]">{user.name} {user.surname}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${roleStyle.color}`}>
                  <RoleIcon className="w-3 h-3" strokeWidth={1.5} />
                  {roleStyle.label}
                </span>
                {user.userBanned && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">Banned</span>}
              </div>
              <p className="text-sm text-[#A89F91] truncate">{user.email}</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="text-center"><p className="font-bold text-[#2D3A31]">{user.activeBorrows}</p><p className="text-xs text-[#A89F91]">Active</p></div>
            <div className="text-center"><p className="font-bold text-[#2D3A31]">{user.totalBorrows}</p><p className="text-xs text-[#A89F91]">Total</p></div>
            <div className="text-center"><p className={`font-bold ${user.unpaidAmount > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>${user.unpaidAmount.toFixed(2)}</p><p className="text-xs text-[#A89F91]">Fines</p></div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onChangeRole(user)} className="p-2 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors" title="Change Role"><ShieldCheck className="w-4 h-4" strokeWidth={1.5} /></button>
            <button onClick={() => onAddFine(user)} className="p-2 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors" title="Add Fine"><DollarSign className="w-4 h-4" strokeWidth={1.5} /></button>
            <button onClick={() => onToggleBan(user.id)} className={`p-2 rounded-full transition-colors ${user.userBanned ? "text-green-600 hover:bg-green-50" : "text-[#C27B66] hover:bg-[#C27B66]/10"}`} title={user.userBanned ? "Unban" : "Ban"}>
              {user.userBanned ? <CheckCircle className="w-4 h-4" strokeWidth={1.5} /> : <Ban className="w-4 h-4" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminUserManagementPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [fines, setFines] = useState<Fine[]>(mockFines);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFineOpen, setIsFineOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [newUser, setNewUser] = useState({ name: "", surname: "", email: "", role: UserRole.CUSTOMER });
  const [newFine, setNewFine] = useState({ amount: "", type: FineType.OVERDUE, description: "" });
  const [newRole, setNewRole] = useState<UserRole>(UserRole.CUSTOMER);

  const usersWithStats: UserWithStats[] = useMemo(() => {
    return users.map((user) => {
      const userBorrows = mockBorrows.filter((b) => b.userId === user.id);
      const userFines = fines.filter((f) => {
        const fineBorrow = mockBorrows.find((b) => b.id === f.borrowId);
        return fineBorrow?.userId === user.id;
      });
      const unpaidFines = userFines.filter((f) => !f.paid);
      return { ...user, activeBorrows: userBorrows.filter((b) => b.borrowState === BorrowState.ACTIVE).length, totalBorrows: userBorrows.length, totalFines: userFines.length, unpaidFines: unpaidFines.length, unpaidAmount: unpaidFines.reduce((sum, f) => sum + f.amount, 0) };
    });
  }, [users, fines]);

  const filteredUsers = useMemo(() => {
    return usersWithStats.filter((user) => {
      const matchesSearch = searchQuery === "" || user.name.toLowerCase().includes(searchQuery.toLowerCase()) || user.surname.toLowerCase().includes(searchQuery.toLowerCase()) || user.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "All" || (statusFilter === "Active" && !user.userBanned) || (statusFilter === "Banned" && user.userBanned);
      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [usersWithStats, searchQuery, statusFilter, roleFilter]);

  const stats = useMemo(() => {
    const activeUsers = users.filter((u) => !u.userBanned).length;
    const bannedUsers = users.filter((u) => u.userBanned).length;
    const customers = users.filter((u) => u.role === UserRole.CUSTOMER).length;
    const employees = users.filter((u) => u.role === UserRole.EMPLOYEE).length;
    const admins = users.filter((u) => u.role === UserRole.ADMIN).length;
    return { totalUsers: users.length, activeUsers, bannedUsers, customers, employees, admins };
  }, [users]);

  const handleCreateUser = () => {
    const user: User = { id: Math.max(...users.map((u) => u.id), 0) + 1, name: newUser.name, surname: newUser.surname, email: newUser.email, passwordHash: "hashed", userBanned: false, role: newUser.role };
    setUsers([...users, user]);
    setNewUser({ name: "", surname: "", email: "", role: UserRole.CUSTOMER });
    setIsCreateOpen(false);
  };

  const handleToggleBan = (userId: number) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, userBanned: !u.userBanned } : u)));
  };

  const handleChangeRole = () => {
    if (!selectedUser) return;
    setUsers(users.map((u) => (u.id === selectedUser.id ? { ...u, role: newRole } : u)));
    setIsRoleOpen(false);
  };

  const handleAddFine = () => {
    if (!selectedUser) return;
    const fine: Fine = { id: Math.max(...fines.map((f) => f.id), 0) + 1, borrowId: 0, amount: parseFloat(newFine.amount), paid: false, payDate: null, fineType: newFine.type, description: newFine.description };
    setFines([...fines, fine]);
    setNewFine({ amount: "", type: FineType.OVERDUE, description: "" });
    setIsFineOpen(false);
  };

  const clearFilters = () => { setSearchQuery(""); setStatusFilter("All"); setRoleFilter("All"); };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero backHref="/admin" backLabel="Back to Dashboard" title="User Management" description="Create, manage, and monitor user accounts" badge={{ icon: Shield, text: "Admin", variant: "admin" }} 
        stats={<><HeroStatCard icon={Users} value={stats.totalUsers} label="Total Users" color="green" /><HeroStatCard icon={UserCheck} value={stats.activeUsers} label="Active" color="beige" /><HeroStatCard icon={UserX} value={stats.bannedUsers} label="Banned" color="red" /><HeroStatCard icon={ShieldCheck} value={stats.admins} label="Admins" color="orange" /></>} />
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <FilterToolbar searchValue={searchQuery} onSearchChange={setSearchQuery} searchPlaceholder="Search by name or email..." showFilters={showFilters} onToggleFilters={() => setShowFilters(!showFilters)} onClear={clearFilters} hasFilters={searchQuery !== "" || statusFilter !== "All" || roleFilter !== "All"}
          actionButton={<button onClick={() => setIsCreateOpen(true)} className="flex items-center gap-2 px-5 py-3 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"><Plus className="w-4 h-4" strokeWidth={1.5} />Create User</button>}>
          <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={[{ label: "All Users", value: "All" }, { label: "Active", value: "Active" }, { label: "Banned", value: "Banned" }]} />
          <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter} options={[{ label: "All Roles", value: "All" }, ...Object.values(UserRole).map((r) => ({ label: r, value: r }))]} />
        </FilterToolbar>
        <SectionHeader title={`Users (${filteredUsers.length})`} icon={Users} />
        {filteredUsers.length === 0 ? <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filter criteria." action={<button onClick={clearFilters} className="px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all">Clear Filters</button>} /> : <div className="space-y-4">{filteredUsers.map((user) => <UserCard key={user.id} user={user} onToggleBan={handleToggleBan} onAddFine={(u) => { setSelectedUser(u); setIsFineOpen(true); }} onChangeRole={(u) => { setSelectedUser(u); setNewRole(u.role); setIsRoleOpen(true); }} />)}</div>}
      </div>
      <ModalForm isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New User" onSubmit={(e) => { e.preventDefault(); handleCreateUser(); }} submitLabel="Create User">
        <div className="grid grid-cols-2 gap-4"><input type="text" placeholder="First Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required /><input type="text" placeholder="Last Name" value={newUser.surname} onChange={(e) => setNewUser({ ...newUser, surname: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required /></div>
        <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
        <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50">{Object.values(UserRole).map((r) => <option key={r} value={r}>{r}</option>)}</select>
      </ModalForm>
      <ModalForm isOpen={isRoleOpen} onClose={() => setIsRoleOpen(false)} title={`Change Role - ${selectedUser?.name} ${selectedUser?.surname}`} onSubmit={(e) => { e.preventDefault(); handleChangeRole(); }} submitLabel="Change Role">
        <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center"><p className="text-sm text-[#A89F91]">Current Role</p><p className="text-xl font-bold text-[#2D3A31]">{selectedUser?.role}</p></div>
        <select value={newRole} onChange={(e) => setNewRole(e.target.value as UserRole)} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50">{Object.values(UserRole).map((r) => <option key={r} value={r}>{r}</option>)}</select>
      </ModalForm>
      <ModalForm isOpen={isFineOpen} onClose={() => setIsFineOpen(false)} title={`Add Fine - ${selectedUser?.name} ${selectedUser?.surname}`} onSubmit={(e) => { e.preventDefault(); handleAddFine(); }} submitLabel="Add Fine">
        <input type="number" step="0.01" placeholder="Amount ($)" value={newFine.amount} onChange={(e) => setNewFine({ ...newFine, amount: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
        <select value={newFine.type} onChange={(e) => setNewFine({ ...newFine, type: e.target.value as FineType })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50">{Object.values(FineType).map((t) => <option key={t} value={t}>{t}</option>)}</select>
        <input type="text" placeholder="Description" value={newFine.description} onChange={(e) => setNewFine({ ...newFine, description: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
      </ModalForm>
    </main>
  );
}
