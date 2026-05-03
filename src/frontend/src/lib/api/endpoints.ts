export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.API_BASE_URL ??
  "http://localhost:5156";

export const API_PREFIX = "/api";

export type Guid = string;
type PathParam = Guid;
type QueryPrimitive = string | number | boolean;
type QueryValue = QueryPrimitive | QueryPrimitive[] | null | undefined;

export type TitleTypeFilter = "Book" | "Magazine";
export type SortDirection = "asc" | "desc";

export type Genre =
  | "Fiction"
  | "NonFiction"
  | "Science"
  | "History"
  | "Biography"
  | "Fantasy"
  | "Romance"
  | "Thriller"
  | "Horror"
  | "Poetry";

export type PhysicalCopyState =
  | "Available"
  | "Borrowed"
  | "Reserved"
  | "Lost"
  | "Damaged";

export type BorrowState = "Active" | "Returned" | "Overdue" | "Lost";
export type ReturnState =
  | "NotReturned"
  | "ReturnedOnTime"
  | "ReturnedLate"
  | "ReturnedDamaged";
export type ReservationState = "Active" | "Fulfilled" | "Cancelled" | "Expired";
export type FineType = "LateFee" | "DamageFee" | "LostItem" | "Other";

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

export interface CatalogTitlesQuery extends PageQuery {
  search?: string;
  genre?: Genre;
  type?: TitleTypeFilter;
  availableOnly?: boolean;
  sort?: "titleName" | "publicationDate" | "availableCopies";
  direction?: SortDirection;
}

export interface BorrowListQuery extends PageQuery {
  search?: string;
  userId?: Guid;
  titleId?: Guid;
  physicalCopyId?: Guid;
  state?: BorrowState;
}

export interface UserListQuery extends PageQuery {
  search?: string;
  banned?: boolean;
  role?: string;
}

export interface FineListQuery extends PageQuery {
  search?: string;
  userId?: Guid;
  borrowId?: Guid;
  paid?: boolean;
  type?: FineType;
}

export interface InventoryCopiesQuery extends PageQuery {
  titleId?: Guid;
  evidenceIdentifier?: Guid;
  availableOnly?: boolean;
  state?: PhysicalCopyState;
  search?: string;
}

export interface ReservationListQuery extends PageQuery {
  userId?: Guid;
  titleId?: Guid;
  state?: ReservationState;
}

export interface ReportQuery {
  range?: "week" | "month" | "year" | "all";
}

function pathParam(value: PathParam): string {
  return encodeURIComponent(value);
}

function withQuery(endpoint: string, query?: object): string {
  if (!query) {
    return endpoint;
  }

  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, rawValue]) => {
    const value = rawValue as QueryValue;

    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)));
      return;
    }

    params.set(key, String(value));
  });

  const queryString = params.toString();
  if (!queryString) {
    return endpoint;
  }

  return `${endpoint}${endpoint.includes("?") ? "&" : "?"}${queryString}`;
}

export function apiUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  // In the browser we prefer same-origin API calls so Next.js rewrites can
  // proxy requests to the backend and keep cookie/CORS behavior consistent.
  if (typeof window !== "undefined" && endpoint.startsWith(API_PREFIX)) {
    return endpoint;
  }

  return `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`;
}

export const apiEndpoints = {
  health: `${API_PREFIX}/health`,

  auth: {
    login: `${API_PREFIX}/auth/login`,
    register: `${API_PREFIX}/auth/register`,
    logout: `${API_PREFIX}/auth/logout`,
    me: `${API_PREFIX}/auth/me`,
    forgotPassword: `${API_PREFIX}/auth/forgot-password`,
    resetPassword: `${API_PREFIX}/auth/reset-password`,
  },

  roles: {
    list: `${API_PREFIX}/roles`,
  },

  catalog: {
    meta: `${API_PREFIX}/catalog/meta`,
    titles: (query?: CatalogTitlesQuery) =>
      withQuery(`${API_PREFIX}/catalog/titles`, query),
    title: (titleId: PathParam) =>
      `${API_PREFIX}/catalog/titles/${pathParam(titleId)}`,
    titleAvailability: (titleId: PathParam) =>
      `${API_PREFIX}/catalog/titles/${pathParam(titleId)}/availability`,
  },

  account: {
    summary: `${API_PREFIX}/account/summary`,
    updateProfile: `${API_PREFIX}/account/profile`,
    borrows: (query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      withQuery(`${API_PREFIX}/account/borrows`, query),
    reservations: (query?: Pick<ReservationListQuery, "state" | "page" | "pageSize">) =>
      withQuery(`${API_PREFIX}/account/reservations`, query),
    fines: (query?: Pick<FineListQuery, "paid" | "type" | "page" | "pageSize">) =>
      withQuery(`${API_PREFIX}/account/fines`, query),
    payFines: `${API_PREFIX}/account/fines/pay`,
  },

  reservations: {
    list: (query?: ReservationListQuery) =>
      withQuery(`${API_PREFIX}/reservations`, query),
    create: `${API_PREFIX}/reservations`,
    detail: (reservationId: PathParam) =>
      `${API_PREFIX}/reservations/${pathParam(reservationId)}`,
    cancel: (reservationId: PathParam) =>
      `${API_PREFIX}/reservations/${pathParam(reservationId)}/cancel`,
  },

  borrows: {
    list: (query?: BorrowListQuery) => withQuery(`${API_PREFIX}/borrows`, query),
    create: `${API_PREFIX}/borrows`,
    detail: (borrowId: PathParam) =>
      `${API_PREFIX}/borrows/${pathParam(borrowId)}`,
    returnBorrow: (borrowId: PathParam) =>
      `${API_PREFIX}/borrows/${pathParam(borrowId)}/return`,
  },

  inventory: {
    titles: (query?: CatalogTitlesQuery) =>
      withQuery(`${API_PREFIX}/inventory/titles`, query),
    createTitle: `${API_PREFIX}/inventory/titles`,
    title: (titleId: PathParam) =>
      `${API_PREFIX}/inventory/titles/${pathParam(titleId)}`,
    titleCopies: (titleId: PathParam) =>
      `${API_PREFIX}/inventory/titles/${pathParam(titleId)}/copies`,
    copies: (query?: InventoryCopiesQuery) =>
      withQuery(`${API_PREFIX}/inventory/copies`, query),
    createCopy: `${API_PREFIX}/inventory/copies`,
    copy: (physicalCopyId: PathParam) =>
      `${API_PREFIX}/inventory/copies/${pathParam(physicalCopyId)}`,
  },

  users: {
    list: (query?: UserListQuery) => withQuery(`${API_PREFIX}/users`, query),
    create: `${API_PREFIX}/users`,
    detail: (userId: PathParam) => `${API_PREFIX}/users/${pathParam(userId)}`,
    update: (userId: PathParam) => `${API_PREFIX}/users/${pathParam(userId)}`,
    borrows: (userId: PathParam, query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      withQuery(`${API_PREFIX}/users/${pathParam(userId)}/borrows`, query),
    reservations: (
      userId: PathParam,
      query?: Pick<ReservationListQuery, "state" | "page" | "pageSize">,
    ) =>
      withQuery(`${API_PREFIX}/users/${pathParam(userId)}/reservations`, query),
    fines: (userId: PathParam, query?: Pick<FineListQuery, "paid" | "type" | "page" | "pageSize">) =>
      withQuery(`${API_PREFIX}/users/${pathParam(userId)}/fines`, query),
    ban: (userId: PathParam) => `${API_PREFIX}/users/${pathParam(userId)}/ban`,
    unban: (userId: PathParam) =>
      `${API_PREFIX}/users/${pathParam(userId)}/unban`,
    roles: (userId: PathParam) =>
      `${API_PREFIX}/users/${pathParam(userId)}/roles`,
  },

  fines: {
    list: (query?: FineListQuery) => withQuery(`${API_PREFIX}/fines`, query),
    create: `${API_PREFIX}/fines`,
    detail: (fineId: PathParam) => `${API_PREFIX}/fines/${pathParam(fineId)}`,
    update: (fineId: PathParam) => `${API_PREFIX}/fines/${pathParam(fineId)}`,
    waive: (fineId: PathParam) =>
      `${API_PREFIX}/fines/${pathParam(fineId)}/waive`,
    pay: (fineId: PathParam) => `${API_PREFIX}/fines/${pathParam(fineId)}/pay`,
  },

  authors: {
    list: (query?: PageQuery) => withQuery(`${API_PREFIX}/authors`, query),
    create: `${API_PREFIX}/authors`,
    detail: (authorId: PathParam) =>
      `${API_PREFIX}/authors/${pathParam(authorId)}`,
    update: (authorId: PathParam) =>
      `${API_PREFIX}/authors/${pathParam(authorId)}`,
    remove: (authorId: PathParam) =>
      `${API_PREFIX}/authors/${pathParam(authorId)}`,
  },

  reports: {
    libraryStatistics: (query?: ReportQuery) =>
      withQuery(`${API_PREFIX}/reports/library-statistics`, query),
    adminDashboard: `${API_PREFIX}/reports/admin-dashboard`,
  },

  files: {
    upload: `${API_PREFIX}/files`,
    detail: (fileId: PathParam) => `${API_PREFIX}/files/${pathParam(fileId)}`,
    remove: (fileId: PathParam) => `${API_PREFIX}/files/${pathParam(fileId)}`,
  },
} as const;
