"use client";

import { AlertTriangle, CheckCircle, Clock, XCircle } from "lucide-react";

type StatusType = "reservation" | "borrow";

interface StatusBadgeProps {
  state: string;
  type: StatusType;
  daysRemaining?: number;
  className?: string;
}

const reservationStyles: Record<
  string,
  { bg: string; text: string; icon: React.ReactNode; label: string }
> = {
  "Active": {
    bg: "bg-[#8C9A84]/10",
    text: "text-[#5A6B52]",
    icon: <Clock className="w-3 h-3" strokeWidth={1.5} />,
    label: "Pending",
  },
  "Fulfilled": {
    bg: "bg-[#2D3A31]/10",
    text: "text-[#2D3A31]",
    icon: <CheckCircle className="w-3 h-3" strokeWidth={1.5} />,
    label: "Ready for Pickup",
  },
  "Expired": {
    bg: "bg-[#A89F91]/10",
    text: "text-[#A89F91]",
    icon: <XCircle className="w-3 h-3" strokeWidth={1.5} />,
    label: "Expired",
  },
  "Cancelled": {
    bg: "bg-[#A89F91]/10",
    text: "text-[#A89F91]",
    icon: <XCircle className="w-3 h-3" strokeWidth={1.5} />,
    label: "Cancelled",
  },
};

export default function StatusBadge({
  state,
  type,
  daysRemaining,
  className = "",
}: StatusBadgeProps) {
  if (type === "borrow") {
    if (state === "Returned") {
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#8C9A84]/10 text-[#5A6B52] ${className}`}
        >
          <CheckCircle className="w-3 h-3" strokeWidth={1.5} />
          Returned
        </span>
      );
    }

    const isOverdue =
      state === "Overdue" ||
      (daysRemaining !== undefined && daysRemaining < 0);
    const isDueSoon =
      daysRemaining !== undefined && daysRemaining >= 0 && daysRemaining <= 3;

    if (isOverdue) {
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66] ${className}`}
        >
          <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
          Overdue
        </span>
      );
    }

    if (isDueSoon) {
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66] ${className}`}
        >
          <Clock className="w-3 h-3" strokeWidth={1.5} />
          Due Soon
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#8C9A84]/10 text-[#5A6B52] ${className}`}
      >
        <CheckCircle className="w-3 h-3" strokeWidth={1.5} />
        Active
      </span>
    );
  }

  // Reservation state
  const style =
    reservationStyles[state] ||
    reservationStyles["Active"];

  // Override for expires soon
  if (
    state === "Active" &&
    daysRemaining !== undefined &&
    daysRemaining <= 1
  ) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#C27B66]/10 text-[#C27B66] ${className}`}
      >
        <Clock className="w-3 h-3" strokeWidth={1.5} />
        Expires Soon
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text} ${className}`}
    >
      {style.icon}
      {style.label}
    </span>
  );
}
