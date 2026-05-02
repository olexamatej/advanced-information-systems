export interface BorrowWithDetails {
  id: string;
  userName: string;
  userEmail: string;
  titleName: string;
  copyId: string;
  borrowState: string;
  returnState: string | null;
  dueDate: string;
  borrowTimeStamp: string;
}
