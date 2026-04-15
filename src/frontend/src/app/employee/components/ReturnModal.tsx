"use client";

import { useState } from "react";
import { Book, User, Calendar } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";
import { PhysicalCopyState } from "@/lib/mockData";
import { BorrowWithDetails } from "./types";

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  borrow: BorrowWithDetails | null;
  onSubmit: (borrowId: number, returnState: PhysicalCopyState) => void;
}

export function ReturnModal({ isOpen, onClose, borrow, onSubmit }: ReturnModalProps) {
  const [returnState, setReturnState] = useState<PhysicalCopyState>(PhysicalCopyState.GOOD);

  if (!borrow) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(borrow.id, returnState);
  };

  const isOverdue = new Date(borrow.dueDate) < new Date();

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
          <span className="font-medium text-[#2D3A31]">{borrow.titleName}</span>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="text-[#2D3A31]">{borrow.userName}</span>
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
        <div className="grid grid-cols-2 gap-3">
          {Object.values(PhysicalCopyState).map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => setReturnState(state)}
              className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                returnState === state
                  ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                  : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
              }`}
            >
              {state}
            </button>
          ))}
        </div>
      </div>
    </ModalForm>
  );
}
