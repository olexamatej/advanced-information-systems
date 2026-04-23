"use client";

import { Modal } from "@/components/ui/Modal";
import { User as UserIcon, BookOpen, Calendar, Clock, AlertCircle, CheckCircle, RotateCcw } from "lucide-react";
import { UserWithStats, BorrowWithDetails } from "./types";

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserWithStats | null;
  borrows: BorrowWithDetails[];
  onReturnBook: (borrowId: string) => void;
}

export function UserDetailsModal({ isOpen, onClose, user, borrows, onReturnBook }: UserDetailsModalProps) {
  if (!user) return null;

  const activeBorrows = borrows.filter((b) => b.borrowState === "Active" || b.borrowState === "Overdue");
  const borrowHistory = borrows.filter((b) => b.borrowState === "Returned" || b.borrowState === "Lost");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Details" size="lg">
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.userBanned ? "bg-[#C27B66]/10" : "bg-[#8C9A84]/10"}`}>
            <UserIcon className={`w-6 h-6 ${user.userBanned ? "text-[#C27B66]" : "text-[#8C9A84]"}`} strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31]">
              {user.name} {user.surname}
            </h2>
            <p className="text-sm text-[#A89F91]">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-[#2D3A31]">{user.activeBorrows}</p>
            <p className="text-xs text-[#A89F91] uppercase tracking-wider">Active</p>
          </div>
          <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-[#2D3A31]">{user.totalBorrows}</p>
            <p className="text-xs text-[#A89F91] uppercase tracking-wider">Total</p>
          </div>
          <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-[#C27B66]">{user.unpaidFines}</p>
            <p className="text-xs text-[#A89F91] uppercase tracking-wider">Unpaid Fines</p>
          </div>
          <div className="bg-[#F9F8F4] rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-[#C27B66]">${user.totalFines.toFixed(2)}</p>
            <p className="text-xs text-[#A89F91] uppercase tracking-wider">Total Fines</p>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-[#2D3A31] mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
            Active Borrows ({activeBorrows.length})
          </h3>
          {activeBorrows.length === 0 ? (
            <p className="text-[#A89F91] text-sm py-4">No active borrows</p>
          ) : (
            <div className="space-y-3">
              {activeBorrows.map((borrow) => (
                <div
                  key={borrow.id}
                  className={`flex items-center justify-between p-4 border rounded-xl ${
                    borrow.isOverdue ? "border-[#C27B66]/50 bg-[#C27B66]/5" : "border-[#E6E2DA]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#8C9A84]/10 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="font-medium text-[#2D3A31]">{borrow.titleName}</p>
                      <p className="text-xs text-[#A89F91]">Copy: {borrow.copyId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`text-sm ${borrow.isOverdue ? "text-[#C27B66] font-medium" : "text-[#2D3A31]"}`}>
                        {borrow.isOverdue ? `${Math.abs(borrow.daysRemaining)} days overdue` : `${borrow.daysRemaining} days remaining`}
                      </p>
                      <p className="text-xs text-[#A89F91]">Due: {new Date(borrow.dueDate).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => onReturnBook(borrow.id)}
                      className="px-4 py-2 bg-[#2D3A31] text-white rounded-full text-sm font-medium hover:bg-[#8C9A84] transition-colors"
                    >
                      Return
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {borrowHistory.length > 0 && (
          <div>
            <h3 className="font-medium text-[#2D3A31] mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              Borrow History ({borrowHistory.length})
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {borrowHistory.map((borrow) => (
                <div key={borrow.id} className="flex items-center justify-between p-3 border border-[#E6E2DA] rounded-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-[#8C9A84]" strokeWidth={1.5} />
                    <span className="text-sm text-[#2D3A31]">{borrow.titleName}</span>
                  </div>
                  <span className="text-xs text-[#A89F91]">
                    Returned {new Date(borrow.borrowTimeStamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
