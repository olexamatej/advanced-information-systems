"use client";

import { useState } from "react";
import { Ban, Copy } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { PhysicalCopyDetail } from "@/lib/api/types";
import { TitleWithStats } from "./types";

interface CopiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: TitleWithStats | null;
  copies: PhysicalCopyDetail[];
  onAddCopy: (titleId: string, purchaseDate: string) => void;
  onMarkCopyLost: (copyId: string) => void;
}

function getTodayDateValue() {
  return new Date().toISOString().split("T")[0];
}

function stateBadgeClass(state: PhysicalCopyDetail["state"]) {
  switch (state) {
    case "Available":
    case "Reserved":
      return "bg-green-100 text-green-700";
    case "Borrowed":
      return "bg-blue-100 text-blue-700";
    case "Damaged":
      return "bg-red-100 text-red-700";
    case "Lost":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function displayCopyState(state: PhysicalCopyDetail["state"]) {
  return state === "Reserved" ? "Available" : state;
}

export function CopiesModal({ isOpen, onClose, title, copies, onAddCopy, onMarkCopyLost }: CopiesModalProps) {
  const [purchaseDate, setPurchaseDate] = useState(getTodayDateValue());

  const handleClose = () => {
    setPurchaseDate(getTodayDateValue());
    onClose();
  };

  if (!title) return null;

  const titleCopies = copies.filter((c) => c.titleId === title.id);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Manage Copies" size="xl">
      <div className="p-6 space-y-6">
        <div className="bg-[#F9F8F4] rounded-2xl p-4">
          <h3 className="font-medium text-[#2D3A31] mb-3">Add New Copy</h3>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="space-y-3">
              <p className="text-sm text-[#A89F91]">
                Every newly added physical copy starts as <span className="font-medium text-green-700">Available</span>.
              </p>
              <div>
                <label className="mb-2 block text-sm font-medium text-[#2D3A31]">
                  Purchase date
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(event) => setPurchaseDate(event.target.value)}
                  className="w-full rounded-xl border border-[#E6E2DA] px-4 py-3 text-sm text-[#2D3A31] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
                />
              </div>
            </div>
            <button
              onClick={() => {
                onAddCopy(title.id, purchaseDate);
                setPurchaseDate(getTodayDateValue());
              }}
              className="px-5 py-3 bg-[#2D3A31] text-white rounded-xl font-medium hover:bg-[#8C9A84] transition-colors"
            >
              Add Copy
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-[#2D3A31] mb-3">Existing Copies ({titleCopies.length})</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {titleCopies.length === 0 ? (
              <p className="text-[#A89F91] text-sm py-4 text-center">No copies available</p>
            ) : (
              titleCopies.map((copy) => (
                <div
                  key={copy.id}
                  className="flex flex-col gap-3 p-4 border border-[#E6E2DA] rounded-xl sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Copy className="mt-0.5 h-5 w-5 shrink-0 text-[#8C9A84]" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <p className="break-all font-mono text-sm font-medium text-[#2D3A31]">
                        {copy.evidenceIdentifier}
                      </p>
                      <p className="text-xs text-[#A89F91]">
                        Purchased: {new Date(copy.purchaseDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${stateBadgeClass(copy.state)}`}
                    >
                      {displayCopyState(copy.state)}
                    </span>
                    {copy.state === "Available" && (
                      <button
                        onClick={() => onMarkCopyLost(copy.id)}
                        className="p-2 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors"
                        title="Mark as lost"
                        aria-label="Mark copy as lost"
                      >
                        <Ban className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
