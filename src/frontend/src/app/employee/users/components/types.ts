import type { UserList } from "@/lib/api/types";

export interface UserWithStats extends UserList {
  activeBorrows: number;
  totalBorrows: number;
  totalFines: number;
  unpaidFines: number;
  overdueBorrows: number;
}

export interface BorrowWithDetails {
  id: string;
  titleName: string;
  copyId: string;
  isOverdue: boolean;
  daysRemaining: number;
  borrowState: string;
  dueDate: string;
  borrowTimeStamp: string;
}
