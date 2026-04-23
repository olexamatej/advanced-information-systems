"use client";

import { User, ArrowRight, RotateCcw, CheckCircle } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { BorrowWithDetails } from "./types";

interface BorrowRowProps {
  borrow: BorrowWithDetails;
  onReturn: (borrow: BorrowWithDetails) => void;
}

export function BorrowRow({ borrow, onReturn }: BorrowRowProps) {
  const isOverdue =
    borrow.borrowState === "Active" && new Date(borrow.dueDate) < new Date();
  const daysRemaining = Math.ceil(
    (new Date(borrow.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const titleName = borrow.physicalCopy?.titleName ?? "Unknown Title";
  const copyId = borrow.physicalCopy?.evidenceIdentifier?.slice(-8) ?? borrow.physicalCopy?.id?.slice(0, 8) ?? "—";
  const userName = borrow.user ? `${borrow.user.name} ${borrow.user.surname}` : "Unknown User";
  const userEmail = borrow.user?.email ?? "";

  return (
    <div
      className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-md ${
        isOverdue ? "border-[#C27B66]/50" : "border-[#E6E2DA]"
      }`}
    >
      <div className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge state={borrow.borrowState} type="borrow" daysRemaining={daysRemaining} />
              {isOverdue && (
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66]">
                  Overdue
                </span>
              )}
            </div>
            <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31] mb-1">
              {titleName}
            </h3>
            <p className="text-sm text-[#A89F91]">Copy: {copyId}</p>
          </div>

          <div className="flex items-center gap-3 lg:w-48">
            <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
              <User className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-[#2D3A31] text-sm truncate">{userName}</p>
              <p className="text-xs text-[#A89F91] truncate">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-6 lg:w-64 text-sm">
            <div>
              <p className="text-xs text-[#A89F91] uppercase tracking-wider mb-1">Borrowed</p>
              <p className="text-[#2D3A31]">{new Date(borrow.borrowTimeStamp).toLocaleDateString()}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#A89F91] hidden sm:block" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-[#A89F91] uppercase tracking-wider mb-1">Due Date</p>
              <p className={isOverdue ? "text-[#C27B66] font-medium" : "text-[#2D3A31]"}>
                {new Date(borrow.dueDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 lg:w-auto">
            {borrow.borrowState === "Active" && (
              <button
                onClick={() => onReturn(borrow)}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                Return
              </button>
            )}
            {(borrow.borrowState === "Returned" || borrow.borrowState === "Lost") && (
              <div className="flex items-center gap-2 px-5 py-2.5 bg-[#8C9A84]/10 text-[#8C9A84] rounded-full text-sm font-medium">
                <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
                {borrow.borrowState}
                {borrow.returnState && borrow.returnState !== "NotReturned" && (
                  <span className="text-[#A89F91]">({borrow.returnState})</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
