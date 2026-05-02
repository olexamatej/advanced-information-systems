"use client";

import { useState, useEffect, useMemo } from "react";
import {
  BarChart3,
  TrendingUp,
  BookOpen,
  Users,
  Library,
  DollarSign,
  PieChart,
  Activity,
} from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { AdminDashboard, TitleList } from "@/lib/api/types";
import { getGenreStyle } from "@/lib/theme";

const GENRES = [
  "Fiction", "NonFiction", "Science", "History", "Biography",
  "Fantasy", "Romance", "Thriller", "Horror", "Poetry",
];

function MiniBarChart({ data, maxValue, color = "bg-[#8C9A84]" }: { data: number[]; maxValue: number; color?: string }) {
  return (
    <div className="flex items-end gap-1 h-16">
      {data.map((value, index) => (
        <div
          key={index}
          className={`flex-1 ${color} rounded-t transition-all hover:opacity-80`}
          style={{ height: maxValue > 0 ? `${(value / maxValue) * 100}%` : "0%" }}
        />
      ))}
    </div>
  );
}

export default function StatisticsPage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [titles, setTitles] = useState<TitleList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dash, titleList] = await Promise.all([
          api.get<AdminDashboard>(apiEndpoints.reports.adminDashboard),
          libraryApi.inventory.listTitles(),
        ]);
        setDashboard(dash);
        setTitles(titleList);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const genreCounts = useMemo(() => {
    return GENRES
      .map((genre) => ({ genre, count: titles.filter((t) => t.genre === genre).length }))
      .filter((g) => g.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [titles]);

  const totalBooks = titles.filter((t) => t.type === "Book").length;
  const totalMagazines = titles.filter((t) => t.type === "Magazine").length;
  const totalAvailable = titles.reduce((sum, t) => sum + t.availableCopies, 0);
  const totalBorrowed = titles.reduce((sum, t) => sum + (t.totalCopies - t.availableCopies), 0);
  const totalCopies = titles.reduce((sum, t) => sum + t.totalCopies, 0);

  const stats = {
    totalTitles: dashboard?.totalTitles ?? titles.length,
    totalCopies: dashboard?.totalCopies ?? totalCopies,
    totalUsers: dashboard?.totalUsers ?? 0,
    bannedUsers: dashboard?.bannedUsers ?? 0,
    activeBorrows: dashboard?.activeBorrows ?? 0,
    overdueBorrows: dashboard?.overdueBorrows ?? 0,
    unpaidFinesCount: dashboard?.unpaidFinesCount ?? 0,
    totalUnpaidAmount: dashboard?.totalUnpaidAmount ?? 0,
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero
        backHref="/employee"
        backLabel="Back to Dashboard"
        title="Library Statistics"
        description="Comprehensive analytics and insights"
        badge={{ icon: BarChart3, text: "Staff Portal" }}
        stats={
          <>
            <HeroStatCard icon={Library} value={loading ? "—" : stats.totalTitles} label="Titles" color="green" />
            <HeroStatCard icon={BookOpen} value={loading ? "—" : stats.activeBorrows} label="Active Borrows" color="orange" />
            <HeroStatCard icon={Users} value={loading ? "—" : stats.totalUsers - stats.bannedUsers} label="Active Users" color="beige" />
            <HeroStatCard icon={DollarSign} value={loading ? "—" : `$${stats.totalUnpaidAmount.toFixed(2)}`} label="Outstanding" color="red" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <section className="mb-12">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-6">Key Metrics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Titles" value={loading ? "—" : stats.totalTitles} subtitle={`${totalBooks} books, ${totalMagazines} periodicals`} icon={Library} />
            <StatCard title="Total Copies" value={loading ? "—" : stats.totalCopies} subtitle={`${totalAvailable} available, ${totalBorrowed} borrowed`} icon={BookOpen} iconBgColor="bg-[#DCCFC2]/30" />
            <StatCard title="Total Users" value={loading ? "—" : stats.totalUsers} subtitle={`${stats.bannedUsers} banned`} icon={Users} iconBgColor="bg-[#A89F91]/20" />
            <StatCard title="Active Borrows" value={loading ? "—" : stats.activeBorrows} subtitle={`${stats.overdueBorrows} overdue`} icon={Activity} iconBgColor="bg-[#C27B66]/10" />
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Availability Overview</h3>
                <PieChart className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              </div>
              {totalCopies > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <ProgressBar label="Available" value={totalAvailable} max={totalCopies} color="bg-[#8C9A84]" />
                    <ProgressBar label="Borrowed" value={totalBorrowed} max={totalCopies} color="bg-[#C27B66]" />
                    <ProgressBar label="Overdue" value={stats.overdueBorrows} max={stats.activeBorrows || 1} color="bg-red-500" />
                  </div>
                  <div className="flex flex-col justify-center">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="bg-[#F9F8F4] rounded-xl p-4">
                        <p className="text-3xl font-bold text-[#8C9A84]">{Math.round((totalAvailable / totalCopies) * 100)}%</p>
                        <p className="text-sm text-[#A89F91]">Available</p>
                      </div>
                      <div className="bg-[#F9F8F4] rounded-xl p-4">
                        <p className="text-3xl font-bold text-[#C27B66]">{Math.round((totalBorrowed / totalCopies) * 100)}%</p>
                        <p className="text-sm text-[#A89F91]">Borrowed</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[#A89F91] text-sm">No inventory data available.</p>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Fines Overview</h3>
                <TrendingUp className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-[#F9F8F4] rounded-xl p-5 text-center">
                  <p className="text-3xl font-bold text-[#C27B66]">${stats.totalUnpaidAmount.toFixed(2)}</p>
                  <p className="text-sm text-[#A89F91] mt-1">Total Outstanding</p>
                </div>
                <div className="bg-[#F9F8F4] rounded-xl p-5 text-center">
                  <p className="text-3xl font-bold text-[#2D3A31]">{stats.unpaidFinesCount}</p>
                  <p className="text-sm text-[#A89F91] mt-1">Unpaid Fines</p>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] mb-6">Genre Distribution</h3>
              {genreCounts.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {genreCounts.slice(0, 6).map((item) => {
                      const style = getGenreStyle(item.genre);
                      return (
                        <div key={item.genre} className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: style.color }} />
                          <span className="flex-1 text-sm text-[#2D3A31]">{item.genre}</span>
                          <span className="text-sm font-medium text-[#2D3A31]">{item.count}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-6 pt-6 border-t border-[#E6E2DA]">
                    <MiniBarChart
                      data={genreCounts.slice(0, 7).map((g) => g.count)}
                      maxValue={Math.max(...genreCounts.map((g) => g.count), 1)}
                    />
                  </div>
                </>
              ) : (
                <p className="text-[#A89F91] text-sm">No genre data available.</p>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] mb-6">Collection Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Books</span>
                  <span className="font-semibold text-[#2D3A31]">{totalBooks}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Periodicals</span>
                  <span className="font-semibold text-[#2D3A31]">{totalMagazines}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Physical Copies</span>
                  <span className="font-semibold text-[#2D3A31]">{stats.totalCopies}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
