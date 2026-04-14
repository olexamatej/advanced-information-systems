"use client";

interface AvailabilityBarProps {
  available: number;
  total: number;
  showLabel?: boolean;
  className?: string;
}

export default function AvailabilityBar({
  available,
  total,
  showLabel = true,
  className = "",
}: AvailabilityBarProps) {
  const percentage = total > 0 ? (available / total) * 100 : 0;
  const isAvailable = available > 0;

  return (
    <div className={`space-y-2 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#A89F91] tracking-wider uppercase">
            Copies
          </span>
          <span className="text-sm font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">
            {available} <span className="text-[#A89F91] font-normal">/ {total}</span>
          </span>
        </div>
      )}
      <div className="h-1.5 bg-[#E6E2DA] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            isAvailable ? "bg-[#8C9A84]" : "bg-[#C27B66]"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
