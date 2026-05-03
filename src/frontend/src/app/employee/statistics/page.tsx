"use client";

import { useState, useEffect, useCallback } from "react";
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
import { getGenreStyle } from "@/lib/theme";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";

interface LibraryStatisticsModel {
  totalTitles: number;
  totalBooks: number;
  totalMagazines: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCopies: number;
  damagedCopies: number;
  lostCopies: number;
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  totalBorrows: number;
  activeBorrows: number;
  overdueBorrows: number;
  activeReservations: number;
  totalFines: number;
  unpaidFinesCount: number;
  totalUnpaidAmount: number;
  totalPaidAmount: number;
  genreCounts: { genre: string; count: number }[];
  mostBorrowedTitles: { titleId: string; titleName: string; type: string; borrowCount: number }[];
}

function TopItemRow({
  rank,
  title,
  subtitle,
  value,
  valueLabel,
  icon = "📚",
}: {
  rank: number;
  title: string;
  subtitle: string;
  value: number;
  valueLabel: string;
  icon?: string;
}) {
  return (
    <div className="flex items-center gap-4 p-4 bg-[#F9F8F4] rounded-xl">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
          rank === 1
            ? "bg-yellow-100 text-yellow-700"
            : rank === 2
            ? "bg-gray-200 text-gray-700"
            : rank === 3
            ? "bg-orange-100 text-orange-700"
            : "bg-[#E6E2DA] text-[#A89F91]"
        }`}
      >
        {rank}
      </div>
      <span className="text-2xl">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-[#2D3A31] truncate">{title}</p>
        <p className="text-sm text-[#A89F91] truncate">{subtitle}</p>
      </div>
      <div className="text-right">
        <p className="font-bold text-[#2D3A31]">{value}</p>
        <p className="text-xs text-[#A89F91]">{valueLabel}</p>
      </div>
    </div>
  );
}

function MiniBarChart({ data, maxValue, color = "bg-[#8C9A84]" }: { data: number[]; maxValue: number; color?: string }) {
  return (
    <div className="flex items-end gap-1 h-16">
      {data.map((value, index) => (
        <div
          key={index}
          className={`flex-1 ${color} rounded-t transition-all hover:opacity-80`}
          style={{ height: `${(value / maxValue) * 100}%` }}
        />
      ))}
    </div>
  );
}

export default function StatisticsPage() {
  const [stats, setStats] = useState<LibraryStatisticsModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<LibraryStatisticsModel>(apiEndpoints.reports.libraryStatistics({ range: "all" }));
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load statistics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  if (!stats) {
    return (
      <main className="min-h-screen bg-[#F9F8F4] flex items-center justify-center">
        <div className="text-[#A89F91]">No statistics available</div>
      </main>
    );
  }

  const genreData = stats.genreCounts.slice(0, 6);
  const mostBorrowed = stats.mostBorrowedTitles.slice(0, 5);
  const genreBarData = stats.genreCounts.slice(0, 7).map((g) => g.count);
  const genreMax = Math.max(...stats.genreCounts.map((g) => g.count), 1);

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
            <HeroStatCard icon={Library} value={stats.totalTitles} label="Titles" color="green" />
            <HeroStatCard icon={BookOpen} value={stats.activeBorrows} label="Active Borrows" color="orange" />
            <HeroStatCard icon={Users} value={stats.activeUsers} label="Active Users" color="beige" />
            <HeroStatCard icon={DollarSign} value={`$${stats.totalUnpaidAmount.toFixed(2)}`} label="Outstanding" color="red" />
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <section className="mb-12">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] mb-6">Key Metrics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Titles" value={stats.totalTitles} subtitle={`${stats.totalBooks} books, ${stats.totalMagazines} periodicals`} icon={Library} />
            <StatCard title="Total Copies" value={stats.totalCopies} subtitle={`${stats.availableCopies} available, ${stats.borrowedCopies} borrowed`} icon={BookOpen} iconBgColor="bg-[#DCCFC2]/30" />
            <StatCard title="Active Users" value={stats.activeUsers} subtitle={`${stats.bannedUsers} banned`} icon={Users} iconBgColor="bg-[#A89F91]/20" />
            <StatCard title="Reservations" value={stats.activeReservations} subtitle={`${stats.activeBorrows} active borrows, ${stats.overdueBorrows} overdue`} icon={Activity} iconBgColor="bg-[#C27B66]/10" />
          </div>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Inventory Status</h3>
                <PieChart className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <ProgressBar label="Available" value={stats.availableCopies} max={stats.totalCopies} color="bg-green-500" />
                  <ProgressBar label="Borrowed" value={stats.borrowedCopies} max={stats.totalCopies} />
                  <ProgressBar label="Reservations" value={stats.activeReservations} max={Math.max(stats.totalCopies, stats.activeReservations)} color="bg-yellow-400" />
                  <ProgressBar label="Damaged" value={stats.damagedCopies} max={stats.totalCopies} color="bg-orange-500" />
                  <ProgressBar label="Lost" value={stats.lostCopies} max={stats.totalCopies + stats.lostCopies} color="bg-red-500" />
                </div>
                <div className="flex flex-col justify-center">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-[#F9F8F4] rounded-xl p-4">
                      <p className="text-3xl font-bold text-[#8C9A84]">{stats.totalCopies > 0 ? Math.round((stats.availableCopies / stats.totalCopies) * 100) : 0}%</p>
                      <p className="text-sm text-[#A89F91]">Available</p>
                    </div>
                    <div className="bg-[#F9F8F4] rounded-xl p-4">
                      <p className="text-3xl font-bold text-[#C27B66]">{stats.totalCopies > 0 ? Math.round((stats.borrowedCopies / stats.totalCopies) * 100) : 0}%</p>
                      <p className="text-sm text-[#A89F91]">Borrowed</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Most Borrowed Books</h3>
                <TrendingUp className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              </div>
              <div className="space-y-3">
                {mostBorrowed.map((item, index) => (
                  <TopItemRow
                    key={`${item.titleId}-${index}`}
                    rank={index + 1}
                    title={item.titleName}
                    subtitle={item.type}
                    value={item.borrowCount}
                    valueLabel="borrows"
                    icon={item.type === "Book" ? "📚" : "📰"}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] mb-6">Genre Distribution</h3>
              <div className="space-y-3">
                {genreData.map((item) => {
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
                <MiniBarChart data={genreBarData} maxValue={genreMax} />
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Fines Overview</h3>
                <DollarSign className="w-5 h-5 text-[#C27B66]" strokeWidth={1.5} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Total Fines</span>
                  <span className="font-bold text-[#2D3A31]">{stats.totalFines}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Unpaid Fines</span>
                  <span className="font-bold text-[#C27B66]">{stats.unpaidFinesCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Unpaid Amount</span>
                  <span className="font-bold text-[#C27B66]">${stats.totalUnpaidAmount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                  <span className="text-sm text-[#2D3A31]">Paid Amount</span>
                  <span className="font-bold text-[#8C9A84]">${stats.totalPaidAmount.toFixed(2)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
