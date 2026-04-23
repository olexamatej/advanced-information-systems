"use client";

import { useState } from "react";
import { Book, User, Calendar } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";
import type { ReturnState } from "@/lib/api/endpoints";
import { BorrowWithDetails } from "./types";

const RETURN_OPTIONS: { value: ReturnState; label: string }[] = [
  { value: "ReturnedOnTime", label: "On Time" },
  { value: "ReturnedLate", label: "Late" },
  { value: "ReturnedDamaged", label: "Damaged" },
];

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  borrow: BorrowWithDetails | null;
  onSubmit: (borrowId: string, returnState: ReturnState) => void;
}

export function ReturnModal({ isOpen, onClose, borrow, onSubmit }: ReturnModalProps) {
  const [returnState, setReturnState] = useState<ReturnState>("ReturnedOnTime");

  if (!borrow) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(borrow.id, returnState);
  };

  const isOverdue = new Date(borrow.dueDate) < new Date();
  const titleName = borrow.physicalCopy?.titleName ?? "Unknown Title";
  const userName = borrow.user ? `${borrow.user.name} ${borrow.user.surname}` : "Unknown User";

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={onClose}
      title="Process Return"
      onSubmit={handleSubmit}
      submitLabel="Confirm Return"
    >
      <div className="bg-[#F9F8F4] rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Book className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="font-medium text-[#2D3A31]">{titleName}</span>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="text-[#2D3A31]">{userName}</span>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className={isOverdue ? "text-[#C27B66] font-medium" : "text-[#2D3A31]"}>
            Due: {new Date(borrow.dueDate).toLocaleDateString()}
            {isOverdue && " (Overdue)"}
          </span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-3">Return Condition</label>
        <div className="grid grid-cols-3 gap-3">
          {RETURN_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setReturnState(value)}
              className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                returnState === value
                  ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                  : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </ModalForm>
  );
}
