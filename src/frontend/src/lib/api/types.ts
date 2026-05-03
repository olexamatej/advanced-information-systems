export interface AuthorList {
  id: string;
  name: string;
  surname: string;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TitleList {
  id: string;
  titleName: string;
  genre: string;
  publicationDate: string;
  pages: number;
  coverImage: string | null;
  type: "Book" | "Magazine";
  isbn: string | null;
  issn: string | null;
  authors: AuthorList[];
  totalCopies: number;
  availableCopies: number;
}

export interface TitleDetail extends TitleList {
  description: string | null;
}

export interface TitleAvailability {
  titleId: string;
  totalCopies: number;
  availableCopies: number;
}

export interface CatalogMeta {
  genres: string[];
  types: string[];
}

export interface ReservationList {
  id: string;
  userId: string;
  titleId: string;
  titleName: string | null;
  userName: string | null;
  userEmail: string | null;
  reservationTimeStamp: string;
  expiryDate: string | null;
  state: "Active" | "Fulfilled" | "Cancelled" | "Expired";
}

export interface UserList {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
  activeBorrows: number;
  totalBorrows: number;
  overdueBorrows: number;
  activeReservations: number;
  unpaidFines: number;
}

export type UserDetail = UserList;

export interface PhysicalCopyDetail {
  id: string;
  evidenceIdentifier: string;
  purchaseDate: string;
  state: string;
  titleId: string;
  titleName: string | null;
}

export interface BorrowList {
  id: string;
  userId: string;
  physicalCopyId: string;
  issuedByEmployeeId: string;
  receivedByEmployeeId: string | null;
  borrowTimeStamp: string;
  dueDate: string;
  borrowState: "Active" | "Returned" | "Overdue" | "Lost";
  returnState: "NotReturned" | "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged";
  userName: string | null;
  userEmail: string | null;
  titleName: string | null;
  copyEvidenceIdentifier: string | null;
  physicalCopyState: string | null;
  isOverdue: boolean;
  daysOverdue: number;
  returnedLate: boolean;
}

export interface BorrowDetail {
  id: string;
  userId: string;
  physicalCopyId: string;
  issuedByEmployeeId: string;
  receivedByEmployeeId: string | null;
  borrowTimeStamp: string;
  dueDate: string;
  borrowState: "Active" | "Returned" | "Overdue" | "Lost";
  returnState: "NotReturned" | "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged";
  userName: string | null;
  userEmail: string | null;
  titleName: string | null;
  copyEvidenceIdentifier: string | null;
  physicalCopyState: string | null;
  isOverdue: boolean;
  daysOverdue: number;
  returnedLate: boolean;
  user: UserList | null;
  issuedByEmployee: UserList | null;
  receivedByEmployee: UserList | null;
  physicalCopy: PhysicalCopyDetail | null;
}

export interface ReservationList {
  id: string;
  userId: string;
  titleId: string;
  titleName: string | null;
  userName: string | null;
  userEmail: string | null;
  reservationTimeStamp: string;
  state: "Active" | "Fulfilled" | "Cancelled" | "Expired";
}

export interface FineList {
  id: string;
  borrowId: string;
  userId: string;
  amount: number;
  paid: boolean;
  payDate: string | null;
  fineType: string;
  description: string | null;
  userName: string | null;
  userEmail: string | null;
  titleName: string | null;
  copyEvidenceIdentifier: string | null;
}

export interface AdminDashboard {
  totalUsers: number;
  bannedUsers: number;
  totalTitles: number;
  totalCopies: number;
  activeBorrows: number;
  overdueBorrows: number;
  unpaidFinesCount: number;
  totalUnpaidAmount: number;
}

export interface AccountSummary {
  user: UserDetail;
  activeBorrowCount: number;
  activeReservationCount: number;
  unpaidFineAmount: number;
}
