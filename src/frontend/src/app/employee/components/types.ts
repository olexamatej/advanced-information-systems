import { Borrow } from "@/lib/mockData";

export interface BorrowWithDetails extends Borrow {
  userName: string;
  userEmail: string;
  titleName: string;
  copyId: string;
}
