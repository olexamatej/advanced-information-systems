"use client";

import { AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { TitleWithStats } from "./types";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: TitleWithStats | null;
  onConfirm: () => void;
}

export function DeleteModal({ isOpen, onClose, book, onConfirm }: DeleteModalProps) {
  if (!book) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Book" size="sm">
      <div className="p-6 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#C27B66]/10 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-[#C27B66]" strokeWidth={1.5} />
        </div>
        <p className="text-[#A89F91] mb-6">
          Are you sure you want to delete &ldquo;{book.titleName}&rdquo;? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-full border border-[#E6E2DA] text-[#A89F91] font-medium hover:bg-[#F9F8F4] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-full bg-[#C27B66] text-white font-medium hover:bg-[#A05A45] transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
