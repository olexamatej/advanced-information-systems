"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api/fetch";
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

interface AdminDashboardDto {
  totalUsers: number;
  bannedUsers: number;
  totalTitles: number;
  totalCopies: number;
  activeBorrows: number;
  overdueBorrows: number;
  unpaidFinesCount: number;
  totalUnpaidAmount: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGet<AdminDashboardDto>("/api/reports/admin-dashboard")
      .then((data) => {
        if (!cancelled) {
          setStats(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="text-[#A89F91]">Loading dashboard...</div>
      </main>
    );
  }

  if (error || !stats) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="text-[#C27B66]">{error || "Something went wrong"}</div>
      </main>
    );
  }

  const recentActivity = [
    { type: "user" as const, message: "User John Doe was banned", time: "2 hours ago", icon: Users },
    { type: "fee" as const, message: "Fine of $15.00 was waived for Alice Smith", time: "4 hours ago", icon: DollarSign },
    { type: "borrow" as const, message: "3 overdue books returned", time: "5 hours ago", icon: BookOpen },
    { type: "system" as const, message: "System backup completed", time: "1 day ago", icon: Settings },
    { type: "user" as const, message: "New user account created: Bob Wilson", time: "1 day ago", icon: Users },
    { type: "fee" as const, message: "Fine payment received: $25.00", time: "2 days ago", icon: DollarSign },
  ];

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        title="Admin Dashboard"
        description="Manage users, override fees, and configure system settings"
        badge={{ icon: Shield, text: "Administrator Access", variant: "admin" }}
        stats={
          <>
            <HeroStatCard icon={AlertCircle} value={stats.unpaidFinesCount} label="Unpaid Fines" color="red" />
            <HeroStatCard icon={Ban} value={stats.bannedUsers} label="Banned Users" color="red" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <section className="mb-12">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-6">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              subtitle={`${stats.bannedUsers} banned`}
              icon={Users}
              href="/admin/users"
            />
            <StatCard
              title="Outstanding Fines"
              value={`$${stats.totalUnpaidAmount.toFixed(2)}`}
              icon={DollarSign}
              iconBgColor="bg-[#C27B66]/10"
              textColor="text-[#C27B66]"
              href="/admin/fees"
            />
            <StatCard
              title="Active Borrows"
              value={stats.activeBorrows}
              subtitle={`${stats.overdueBorrows} overdue`}
              icon={BookOpen}
              iconBgColor="bg-[#8C9A84]/10"
              href="/employee"
            />
            <StatCard
              title="Collection"
              value={stats.totalTitles}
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
                {recentActivity.map((activity, index) => (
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
                { label: "Email Service", status: "Online" },
              ].map((service) => (
                <div key={service.label} className="flex items-center justify-between">
                  <span className="text-[#2D3A31]">{service.label}</span>
                  <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                    <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
                    {service.status}
                  </span>
                </div>
              ))}
              <div className="pt-4 border-t border-[#E6E2DA]">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#A89F91]">Storage Used</span>
                  <span className="text-[#2D3A31] font-medium">72%</span>
                </div>
                <div className="mt-2 h-2 bg-[#F9F8F4] rounded-full overflow-hidden">
                  <div className="h-full bg-[#8C9A84] rounded-full" style={{ width: "72%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
