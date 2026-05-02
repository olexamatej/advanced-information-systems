export interface AuthorList {
  id: string;
  name: string;
  surname: string;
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

export interface UserList {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
}

export interface UserDetail extends UserList {}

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
}

export interface BorrowDetail {
  id: string;
  borrowTimeStamp: string;
  dueDate: string;
  borrowState: "Active" | "Returned" | "Overdue" | "Lost";
  returnState: "NotReturned" | "ReturnedOnTime" | "ReturnedLate" | "ReturnedDamaged";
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
  reservationTimeStamp: string;
  state: "Active" | "Fulfilled" | "Cancelled" | "Expired";
  expiryDate: string | null;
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
