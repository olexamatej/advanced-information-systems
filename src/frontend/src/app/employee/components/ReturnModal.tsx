"use client";

import { useState } from "react";
import { Book, User, Calendar } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";
import { BorrowWithDetails } from "./types";

type ReturnState = "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged";
type ReturnedCopyState = "Available" | "Damaged";

const RETURN_STATES: { value: ReturnState; label: string }[] = [
  { value: "ReturnedOnTime", label: "Good Condition" },
  { value: "ReturnedLate", label: "Returned Late" },
  { value: "ReturnedDamaged", label: "Damaged" },
];

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  borrow: BorrowWithDetails | null;
  onSubmit: (borrowId: string, returnState: ReturnState, physicalCopyState: ReturnedCopyState) => void;
  isSubmitting?: boolean;
}

export function ReturnModal({ isOpen, onClose, borrow, onSubmit, isSubmitting = false }: ReturnModalProps) {
  const [returnState, setReturnState] = useState<ReturnState>("ReturnedOnTime");

  if (!borrow) return null;

  const handleClose = () => {
    setReturnState("ReturnedOnTime");
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(
      borrow.id,
      returnState,
      returnState === "ReturnedDamaged" ? "Damaged" : "Available",
    );
  };

  const isOverdue = new Date(borrow.dueDate) < new Date();

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={handleClose}
      title="Process Return"
      onSubmit={handleSubmit}
      submitLabel={isSubmitting ? "Processing..." : "Confirm Return"}
      submitDisabled={isSubmitting}
    >
      <div className="bg-[#F9F8F4] rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Book className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="font-medium text-[#2D3A31]">{borrow.titleName ?? "Unknown Title"}</span>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="text-[#2D3A31]">{borrow.userName ?? "Unknown User"}</span>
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
        <div className="grid grid-cols-1 gap-3">
          {RETURN_STATES.map((state) => (
            <button
              key={state.value}
              type="button"
              disabled={isSubmitting}
              onClick={() => setReturnState(state.value)}
              className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                returnState === state.value
                  ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                  : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {state.label}
            </button>
          ))}
        </div>
      </div>
    </ModalForm>
  );
}
