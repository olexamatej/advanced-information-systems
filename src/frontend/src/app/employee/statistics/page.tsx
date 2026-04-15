"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  mockTitles,
  mockPhysicalCopies,
  mockBorrows,
  mockUsers,
  mockFines,
  mockReviews,
  getTitleById,
  BorrowState,
  Genre,
  PhysicalCopyState,
} from "@/lib/mockData";
import {
  BarChart3,
  ArrowLeft,
  TrendingUp,
  BookOpen,
  Users,
  Library,
  DollarSign,
  Star,
  PieChart,
  Activity,
} from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { HeroStatCard } from "@/components/ui/HeroStatCard";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import SectionHeader from "@/components/ui/SectionHeader";
import { getGenreStyle } from "@/lib/theme";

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
  const [timeRange] = useState<"week" | "month" | "year" | "all">("all");

  const stats = useMemo(() => {
    const totalTitles = mockTitles.length;
    const totalBooks = mockTitles.filter((t) => t.type === "book").length;
    const totalMagazines = mockTitles.filter((t) => t.type === "magazine").length;
    const totalCopies = mockPhysicalCopies.length;
    const totalUsers = mockUsers.length;
    const activeUsers = mockUsers.filter((u) => !u.userBanned).length;
    const bannedUsers = mockUsers.filter((u) => u.userBanned).length;

    const totalBorrows = mockBorrows.length;
    const activeBorrows = mockBorrows.filter((b) => b.borrowState === BorrowState.ACTIVE).length;
    const overdueBorrows = mockBorrows.filter(
      (b) => b.borrowState === BorrowState.ACTIVE && new Date(b.dueDate) < new Date()
    ).length;

    const totalFines = mockFines.length;
    const unpaidFines = mockFines.filter((f) => !f.paid);
    const totalUnpaidAmount = unpaidFines.reduce((sum, f) => sum + f.amount, 0);
    const totalPaidAmount = mockFines.filter((f) => f.paid).reduce((sum, f) => sum + f.amount, 0);

    const availableCopies = mockPhysicalCopies.filter((copy) => {
      const isBorrowed = mockBorrows.some(
        (b) => b.copyEvidenceIdentifier === copy.evidenceIdentifier && b.borrowState === BorrowState.ACTIVE
      );
      return !isBorrowed;
    }).length;
    const borrowedCopies = totalCopies - availableCopies;

    const copyConditions = {
      new: mockPhysicalCopies.filter((c) => c.state === PhysicalCopyState.NEW).length,
      good: mockPhysicalCopies.filter((c) => c.state === PhysicalCopyState.GOOD).length,
      worn: mockPhysicalCopies.filter((c) => c.state === PhysicalCopyState.WORN).length,
      damaged: mockPhysicalCopies.filter((c) => c.state === PhysicalCopyState.DAMAGED).length,
      lost: mockPhysicalCopies.filter((c) => c.state === PhysicalCopyState.LOST).length,
    };

    const genreCounts = Object.values(Genre)
      .map((genre) => ({ genre, count: mockTitles.filter((t) => t.genre === genre).length }))
      .sort((a, b) => b.count - a.count);

    const topRatedBooks = mockTitles
      .map((title) => {
        const reviews = mockReviews.filter((r) => r.titleId === title.id);
        const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
        return { ...title, avgRating, reviewCount: reviews.length };
      })
      .filter((t) => t.reviewCount > 0)
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 5);

    const borrowCounts = mockBorrows.reduce((acc, borrow) => {
      const copy = mockPhysicalCopies.find((c) => c.evidenceIdentifier === borrow.copyEvidenceIdentifier);
      if (copy) acc[copy.titleId] = (acc[copy.titleId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const mostBorrowedBooks = Object.entries(borrowCounts)
      .map(([titleId, count]) => ({ title: getTitleById(parseInt(titleId))!, borrowCount: count }))
      .filter((item) => item.title)
      .sort((a, b) => b.borrowCount - a.borrowCount)
      .slice(0, 5);

    return {
      totalTitles,
      totalBooks,
      totalMagazines,
      totalCopies,
      availableCopies,
      borrowedCopies,
      totalUsers,
      activeUsers,
      bannedUsers,
      totalBorrows,
      activeBorrows,
      overdueBorrows,
      totalFines,
      totalUnpaidAmount,
      totalPaidAmount,
      copyConditions,
      genreCounts,
      topRatedBooks,
      mostBorrowedBooks,
    };
  }, []);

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
            <StatCard title="Active Borrows" value={stats.activeBorrows} subtitle={`${stats.overdueBorrows} overdue`} icon={Activity} iconBgColor="bg-[#C27B66]/10" />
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
                  <ProgressBar label="New" value={stats.copyConditions.new} max={stats.totalCopies} color="bg-green-500" />
                  <ProgressBar label="Good" value={stats.copyConditions.good} max={stats.totalCopies} />
                  <ProgressBar label="Worn" value={stats.copyConditions.worn} max={stats.totalCopies} color="bg-yellow-500" />
                  <ProgressBar label="Damaged" value={stats.copyConditions.damaged} max={stats.totalCopies} color="bg-orange-500" />
                  <ProgressBar label="Lost" value={stats.copyConditions.lost} max={stats.totalCopies} color="bg-red-500" />
                </div>
                <div className="flex flex-col justify-center">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-[#F9F8F4] rounded-xl p-4">
                      <p className="text-3xl font-bold text-[#8C9A84]">{Math.round((stats.availableCopies / stats.totalCopies) * 100)}%</p>
                      <p className="text-sm text-[#A89F91]">Available</p>
                    </div>
                    <div className="bg-[#F9F8F4] rounded-xl p-4">
                      <p className="text-3xl font-bold text-[#C27B66]">{Math.round((stats.borrowedCopies / stats.totalCopies) * 100)}%</p>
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
                {stats.mostBorrowedBooks.map((item, index) => (
                  <TopItemRow
                    key={item.title.id}
                    rank={index + 1}
                    title={item.title.title}
                    subtitle={item.title.authors.map((a) => `${a.name} ${a.surname}`).join(", ")}
                    value={item.borrowCount}
                    valueLabel="borrows"
                    icon={"type" in item.title && item.title.type === "book" ? "📚" : "📰"}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31] mb-6">Genre Distribution</h3>
              <div className="space-y-3">
                {stats.genreCounts.slice(0, 6).map((item) => {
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
                <MiniBarChart data={stats.genreCounts.slice(0, 7).map((g) => g.count)} maxValue={Math.max(...stats.genreCounts.map((g) => g.count))} />
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#2D3A31]">Top Rated</h3>
                <Star className="w-5 h-5 text-[#C27B66] fill-[#C27B66]" strokeWidth={1.5} />
              </div>
              <div className="space-y-3">
                {stats.topRatedBooks.map((book, index) => (
                  <TopItemRow
                    key={book.id}
                    rank={index + 1}
                    title={book.title}
                    subtitle={`${book.reviewCount} reviews`}
                    value={book.avgRating}
                    valueLabel="rating"
                    icon={book.type === "book" ? "📚" : "📰"}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
