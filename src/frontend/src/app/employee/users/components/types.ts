import { User } from "@/lib/mockData";

export interface UserWithStats extends User {
  activeBorrows: number;
  totalBorrows: number;
  totalFines: number;
  unpaidFines: number;
  overdueBorrows: number;
}

export interface BorrowWithDetails {
  id: number;
  titleName: string;
  copyId: string;
  isOverdue: boolean;
  daysRemaining: number;
  borrowState: string;
  dueDate: string;
  borrowTimeStamp: string;
}
