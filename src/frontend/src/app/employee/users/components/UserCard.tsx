"use client";

import { User as UserIcon, Eye } from "lucide-react";
import { UserWithStats } from "./types";

interface UserCardProps {
  user: UserWithStats;
  onView: (user: UserWithStats) => void;
}

export function UserCard({ user, onView }: UserCardProps) {
  return (
    <div
      className={`group bg-white rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-md ${
        user.userBanned ? "border-[#C27B66]/50" : "border-[#E6E2DA]"
      }`}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                user.userBanned ? "bg-[#C27B66]/10" : "bg-[#8C9A84]/10"
              }`}
            >
              <UserIcon
                className={`w-6 h-6 ${user.userBanned ? "text-[#C27B66]" : "text-[#8C9A84]"}`}
                strokeWidth={1.5}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">
                  {user.name} {user.surname}
                </h3>
                {user.userBanned && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">
                    Banned
                  </span>
                )}
              </div>
              <p className="text-sm text-[#A89F91] truncate">{user.email}</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-bold text-[#2D3A31]">{user.activeBorrows}</p>
              <p className="text-xs text-[#A89F91]">Active loans</p>
            </div>
            <div className="text-center">
              <p className={`font-bold ${user.overdueBorrows > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                {user.overdueBorrows}
              </p>
              <p className="text-xs text-[#A89F91]">Overdue loans</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-[#2D3A31]">{user.totalBorrows}</p>
              <p className="text-xs text-[#A89F91]">All loans</p>
            </div>
            <div className="text-center">
              <p className={`font-bold ${user.unpaidFines > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                {user.unpaidFines}
              </p>
              <p className="text-xs text-[#A89F91]">Unpaid fines</p>
            </div>
            <div className="text-center">
              <p className={`font-bold ${user.totalFines > 0 ? "text-[#C27B66]" : "text-[#2D3A31]"}`}>
                ${user.totalFines.toFixed(2)}
              </p>
              <p className="text-xs text-[#A89F91]">All fine charges</p>
            </div>
          </div>

          <button
            onClick={() => onView(user)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
            Details & Fines
          </button>
        </div>
      </div>
    </div>
  );
}
