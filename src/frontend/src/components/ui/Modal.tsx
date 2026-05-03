"use client";

import { X } from "lucide-react";
import { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeMap = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

export function Modal({ isOpen, onClose, title, children, size = "md" }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className={`bg-white rounded-3xl shadow-2xl w-full ${sizeMap[size]} max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200`}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#E6E2DA]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31]">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F9F8F4] transition-colors"
          >
            <X className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface ModalFormProps extends ModalProps {
  onSubmit: (e: React.FormEvent) => void;
  submitLabel?: string;
  cancelLabel?: string;
  submitDisabled?: boolean;
}

export function ModalForm({
  isOpen,
  onClose,
  title,
  children,
  onSubmit,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  submitDisabled = false,
  size = "md",
}: ModalFormProps) {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size={size}>
      <form onSubmit={onSubmit} className="p-6 space-y-5">
        {children}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-full border border-[#E6E2DA] text-[#A89F91] font-medium hover:bg-[#F9F8F4] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            disabled={submitDisabled}
            className="flex-1 py-3 rounded-full bg-[#2D3A31] text-white font-medium hover:bg-[#8C9A84] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
