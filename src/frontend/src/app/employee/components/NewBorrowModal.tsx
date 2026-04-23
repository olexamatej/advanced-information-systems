"use client";

import { useState, useMemo } from "react";
import { User, Book, Calendar } from "lucide-react";
import { ModalForm } from "@/components/ui/Modal";

interface NewBorrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (userId: string, physicalCopyId: string, dueDate: string) => void;
}

export function NewBorrowModal({ isOpen, onClose, onSubmit }: NewBorrowModalProps) {
  const [userId, setUserId] = useState("");
  const [physicalCopyId, setPhysicalCopyId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const defaultDueDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split("T")[0];
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(userId, physicalCopyId, dueDate || defaultDueDate);
    setUserId("");
    setPhysicalCopyId("");
    setDueDate("");
    onClose();
  };

  return (
    <ModalForm
      isOpen={isOpen}
      onClose={onClose}
      title="New Borrow"
      onSubmit={handleSubmit}
      submitLabel="Create Borrow"
    >
      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">User ID (GUID)</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all font-mono text-sm"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Physical Copy ID (GUID)</label>
        <div className="relative">
          <Book className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
          <input
            type="text"
            value={physicalCopyId}
            onChange={(e) => setPhysicalCopyId(e.target.value)}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all font-mono text-sm"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2D3A31] mb-2">Due Date</label>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
          <input
            type="date"
            value={dueDate || defaultDueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
            required
          />
        </div>
      </div>
    </ModalForm>
  );
}
