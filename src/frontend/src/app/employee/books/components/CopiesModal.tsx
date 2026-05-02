"use client";

import { useState, useEffect } from "react";
import { Copy, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import { libraryApi } from "@/lib/api/features";
import type { PhysicalCopyDetail } from "@/lib/api/types";
import type { PhysicalCopyState } from "@/lib/api/endpoints";
import { TitleWithStats } from "./types";

const COPY_STATES: PhysicalCopyState[] = ["Available", "Borrowed", "Reserved", "Lost", "Damaged"];

const stateColors: Record<string, string> = {
  Available: "bg-green-100 text-green-700",
  Borrowed: "bg-blue-100 text-blue-700",
  Reserved: "bg-yellow-100 text-yellow-700",
  Lost: "bg-gray-100 text-gray-700",
  Damaged: "bg-red-100 text-red-700",
};

interface CopiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: TitleWithStats | null;
  onChanged: () => void;
}

export function CopiesModal({ isOpen, onClose, title, onChanged }: CopiesModalProps) {
  const [copies, setCopies] = useState<PhysicalCopyDetail[]>([]);
  const [newCopyState, setNewCopyState] = useState<PhysicalCopyState>("Available");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && title) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);
      libraryApi.inventory
        .listTitleCopies(title.id)
        .then(setCopies)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isOpen, title]);

  if (!title) return null;

  const handleAddCopy = async () => {
    try {
      const copy = await api.post<PhysicalCopyDetail>(apiEndpoints.inventory.createCopy, {
        titleId: title.id,
        purchaseDate: new Date().toISOString().split("T")[0],
        state: newCopyState,
      });
      setCopies((prev) => [...prev, copy]);
      onChanged();
    } catch {
      // silently fail
    }
  };

  const handleDeleteCopy = async (copyId: string) => {
    try {
      await api.delete(apiEndpoints.inventory.copy(copyId));
      setCopies((prev) => prev.filter((c) => c.id !== copyId));
      onChanged();
    } catch {
      // silently fail
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Copies" size="lg">
      <div className="p-6 space-y-6">
        <div className="bg-[#F9F8F4] rounded-2xl p-4">
          <h3 className="font-medium text-[#2D3A31] mb-3">Add New Copy</h3>
          <div className="flex gap-3">
            <select
              value={newCopyState}
              onChange={(e) => setNewCopyState(e.target.value as PhysicalCopyState)}
              className="flex-1 px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            >
              {COPY_STATES.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
            <button
              onClick={handleAddCopy}
              className="px-5 py-3 bg-[#2D3A31] text-white rounded-xl font-medium hover:bg-[#8C9A84] transition-colors"
            >
              Add Copy
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-[#2D3A31] mb-3">
            Existing Copies ({loading ? "…" : copies.length})
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {loading ? (
              <p className="text-[#A89F91] text-sm py-4 text-center">Loading…</p>
            ) : copies.length === 0 ? (
              <p className="text-[#A89F91] text-sm py-4 text-center">No copies available</p>
            ) : (
              copies.map((copy) => (
                <div
                  key={copy.id}
                  className="flex items-center justify-between p-4 border border-[#E6E2DA] rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <Copy className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                    <div>
                      <p className="text-sm font-medium text-[#2D3A31] font-mono">
                        {copy.evidenceIdentifier}
                      </p>
                      <p className="text-xs text-[#A89F91]">
                        Purchased: {new Date(copy.purchaseDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${stateColors[copy.state] ?? "bg-gray-100 text-gray-700"}`}>
                      {copy.state}
                    </span>
                    <button
                      onClick={() => handleDeleteCopy(copy.id)}
                      className="p-2 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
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
