"use client";

import { LucideIcon } from "lucide-react";

interface ActivityItemProps {
  type: "user" | "fee" | "borrow" | "system";
  message: string;
  time: string;
  icon: LucideIcon;
}

const colorMap = {
  user: "bg-blue-100 text-blue-700",
  fee: "bg-[#C27B66]/20 text-[#C27B66]",
  borrow: "bg-[#8C9A84]/20 text-[#8C9A84]",
  system: "bg-[#A89F91]/20 text-[#A89F91]",
};

export function ActivityItem({ type, message, time, icon: Icon }: ActivityItemProps) {
  return (
    <div className="flex items-start gap-3 p-3 bg-[#F9F8F4] rounded-xl">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colorMap[type]}`}>
        <Icon className="w-4 h-4" strokeWidth={1.5} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[#2D3A31]">{message}</p>
        <p className="text-xs text-[#A89F91]">{time}</p>
      </div>
    </div>
  );
}
