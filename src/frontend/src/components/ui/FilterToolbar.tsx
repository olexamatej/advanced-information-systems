"use client";

import { Search, Filter, ChevronDown } from "lucide-react";
import { ReactNode } from "react";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  showFilters: boolean;
  onToggleFilters: () => void;
  actionButton?: ReactNode;
  children?: ReactNode;
  onClear?: () => void;
  hasFilters?: boolean;
}

export function FilterToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  showFilters,
  onToggleFilters,
  actionButton,
  children,
  onClear,
  hasFilters = false,
}: FilterToolbarProps) {
  return (
    <div className="bg-white rounded-3xl border border-[#E6E2DA] p-6 mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A89F91]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleFilters}
            className={`flex items-center gap-2 px-5 py-3 rounded-full border transition-all ${
              showFilters
                ? "bg-[#2D3A31] border-[#2D3A31] text-white"
                : "border-[#E6E2DA] text-[#2D3A31] hover:bg-[#F9F8F4]"
            }`}
          >
            <Filter className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm font-medium">Filter</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
              strokeWidth={1.5}
            />
          </button>

          {actionButton}
        </div>
      </div>

      {showFilters && (
        <div className="mt-6 pt-6 border-t border-[#E6E2DA] animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-wrap gap-4 items-end">
            {children}

            {hasFilters && onClear && (
              <button
                onClick={onClear}
                className="px-5 py-2.5 text-sm text-[#C27B66] hover:text-[#A05A45] hover:bg-[#C27B66]/5 rounded-full transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
}

export function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-[#A89F91] tracking-wider uppercase">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-2.5 rounded-full border border-[#E6E2DA] bg-white text-sm text-[#2D3A31] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 min-w-[140px]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
