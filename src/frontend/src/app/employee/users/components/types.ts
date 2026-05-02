export interface UserWithStats {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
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
