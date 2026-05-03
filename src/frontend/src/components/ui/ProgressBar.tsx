"use client";

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  color?: string;
}

export function ProgressBar({ label, value, max, color = "bg-[#8C9A84]" }: ProgressBarProps) {
  const safeMax = Math.max(max, 1);
  const percentage = Math.min(100, Math.round((value / safeMax) * 100));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[#2D3A31]">{label}</span>
        <span className="text-[#A89F91]">
          {value} ({percentage}%)
        </span>
      </div>
      <div className="h-2 bg-[#F9F8F4] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
