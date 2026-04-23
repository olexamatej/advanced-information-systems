"use client";

import { useState, useEffect } from "react";
import {
  Shield,
  Users,
  DollarSign,
  Settings,
  AlertCircle,
  CheckCircle,
  Ban,
  BookOpen,
  Library,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { StatCard } from "@/components/ui/StatCard";
import SectionHeader from "@/components/ui/SectionHeader";
import { QuickActionCard } from "./components/QuickActionCard";
import { ActivityItem } from "./components/ActivityItem";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { AdminDashboard } from "@/lib/api/types";

const PLACEHOLDER_ACTIVITY = [
  { type: "user" as const, message: "User management activity", time: "Today", icon: Users },
  { type: "fee" as const, message: "Fine override activity", time: "Today", icon: DollarSign },
  { type: "borrow" as const, message: "Borrow/return activity", time: "Today", icon: BookOpen },
  { type: "system" as const, message: "System backup completed", time: "Yesterday", icon: Settings },
];

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<AdminDashboard>(apiEndpoints.reports.adminDashboard)
      .then(setDashboard)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    totalUsers: dashboard?.totalUsers ?? 0,
    bannedUsers: dashboard?.bannedUsers ?? 0,
    totalUnpaidAmount: dashboard?.totalUnpaidAmount ?? 0,
    unpaidCount: dashboard?.unpaidFinesCount ?? 0,
    activeBorrows: dashboard?.activeBorrows ?? 0,
    overdueBorrows: dashboard?.overdueBorrows ?? 0,
    totalBooks: dashboard?.totalTitles ?? 0,
    totalCopies: dashboard?.totalCopies ?? 0,
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        title="Admin Dashboard"
        description="Manage users, override fees, and configure system settings"
        badge={{ icon: Shield, text: "Administrator Access", variant: "admin" }}
        stats={
          <>
            <HeroStatCard icon={AlertCircle} value={loading ? "—" : stats.unpaidCount} label="Unpaid Fines" color="red" />
            <HeroStatCard icon={Ban} value={loading ? "—" : stats.bannedUsers} label="Banned Users" color="red" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <section className="mb-12">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-6">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={loading ? "—" : stats.totalUsers}
              subtitle={`${stats.bannedUsers} banned`}
              icon={Users}
              href="/admin/users"
            />
            <StatCard
              title="Outstanding Fines"
              value={loading ? "—" : `$${stats.totalUnpaidAmount.toFixed(2)}`}
              icon={DollarSign}
              iconBgColor="bg-[#C27B66]/10"
              textColor="text-[#C27B66]"
              href="/admin/fees"
            />
            <StatCard
              title="Active Borrows"
              value={loading ? "—" : stats.activeBorrows}
              subtitle={`${stats.overdueBorrows} overdue`}
              icon={BookOpen}
              iconBgColor="bg-[#8C9A84]/10"
              href="/employee"
            />
            <StatCard
              title="Collection"
              value={loading ? "—" : stats.totalBooks}
              subtitle={`${stats.totalCopies} physical copies`}
              icon={Library}
              iconBgColor="bg-[#DCCFC2]/30"
              href="/employee/books"
            />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-6">
            Quick Actions
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <QuickActionCard
              title="Manage Users"
              description="Ban/unban users, create accounts, view user details"
              icon={Users}
              href="/admin/users"
              color="bg-[#2D3A31]"
            />
            <QuickActionCard
              title="Fee Override"
              description="Waive, modify or clear user fines and fees"
              icon={DollarSign}
              href="/admin/fees"
              color="bg-[#C27B66]"
            />
            <QuickActionCard
              title="System Settings"
              description="Configure library settings, backup data, manage authors"
              icon={Settings}
              href="/admin/system"
              color="bg-[#8C9A84]"
            />
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <SectionHeader title="Recent Admin Activity" icon={BarChart3} />
            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="space-y-3">
                {PLACEHOLDER_ACTIVITY.map((activity, index) => (
                  <ActivityItem key={index} {...activity} />
                ))}
              </div>
            </div>
          </div>

          <div>
            <SectionHeader title="System Status" icon={TrendingUp} />
            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6 space-y-4">
              {[
                { label: "Database", status: "Online" },
                { label: "API Server", status: "Online" },
                { label: "Storage", status: "Online" },
              ].map((service) => (
                <div key={service.label} className="flex items-center justify-between">
                  <span className="text-[#2D3A31]">{service.label}</span>
                  <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                    <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
                    {service.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
