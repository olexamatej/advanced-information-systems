import { api } from "./client";
import { apiEndpoints } from "./endpoints";
import type {
  AccountSummary,
  AuthorList,
  BorrowDetail,
  BorrowList,
  FineList,
  PageResult,
  PhysicalCopyDetail,
  ReservationList,
  TitleList,
  UserList,
} from "./types";
import type {
  BorrowListQuery,
  CatalogTitlesQuery,
  FineListQuery,
  InventoryCopiesQuery,
  ReservationListQuery,
  UserListQuery,
} from "./endpoints";

export async function getPage<T>(path: string): Promise<PageResult<T>> {
  return api.get<PageResult<T>>(path);
}

/**
 * Fetch the first page with an optional pageSize.
 * Default pageSize is 100. For bounded data, use a smaller pageSize.
 */
export async function fetchFirstPage<T>(path: string, defaultPageSize = 100): Promise<T[]> {
  const [basePath, queryString = ""] = path.split("?");
  const params = new URLSearchParams(queryString);

  if (!params.has("page")) params.set("page", "1");
  if (!params.has("pageSize")) params.set("pageSize", String(defaultPageSize));

  return (await getPage<T>(`${basePath}?${params.toString()}`)).items;
}

/**
 * Fetch ALL pages for a given path by looping through paginated results.
 * WARNING: This can be slow and memory-intensive for large datasets.
 * Only use this for small, bounded reference data (e.g. author dropdowns).
 * For large lists, use fetchFirstPage or getPage directly with server-side filtering.
 */
export async function fetchAllPages<T>(path: string): Promise<T[]> {
  const [basePath, queryString = ""] = path.split("?");
  const params = new URLSearchParams(queryString);

  if (params.has("page") || params.has("pageSize")) {
    return (await getPage<T>(path)).items;
  }

  params.set("page", "1");
  params.set("pageSize", "100");

  const firstPagePath = `${basePath}?${params.toString()}`;
  const firstPage = await getPage<T>(firstPagePath);
  const items = [...firstPage.items];

  while (items.length < firstPage.total) {
    params.set("page", String(Math.floor(items.length / firstPage.pageSize) + 1));
    const page = await getPage<T>(`${basePath}?${params.toString()}`);
    if (page.items.length === 0) break;
    items.push(...page.items);
  }

  return items;
}

/**
 * @deprecated Use fetchAllPages instead. Same behavior, clearer name.
 */
export const getPageItems = fetchAllPages;

export const libraryApi = {
  catalog: {
    listTitles: (query?: CatalogTitlesQuery) =>
      fetchFirstPage<TitleList>(apiEndpoints.catalog.titles(query), 100),
  },
  inventory: {
    listTitles: (query?: CatalogTitlesQuery) =>
      fetchFirstPage<TitleList>(apiEndpoints.inventory.titles(query), 100),
    listCopies: (query?: InventoryCopiesQuery) =>
      fetchFirstPage<PhysicalCopyDetail>(apiEndpoints.inventory.copies(query), 100),
    listTitleCopies: (titleId: string) =>
      fetchFirstPage<PhysicalCopyDetail>(apiEndpoints.inventory.titleCopies(titleId), 100),
  },
  authors: {
    list: () => fetchFirstPage<AuthorList>(apiEndpoints.authors.list(), 100),
  },
  borrows: {
    list: (query?: BorrowListQuery) =>
      fetchFirstPage<BorrowList>(apiEndpoints.borrows.list(query), 100),
    create: (body: { userId: string; physicalCopyId: string; dueDate: string }) =>
      api.post<BorrowDetail>(apiEndpoints.borrows.create, body),
    returnBorrow: (
      borrowId: string,
      body: { returnState?: string; physicalCopyState?: string },
    ) => api.post<BorrowDetail>(apiEndpoints.borrows.returnBorrow(borrowId), body),
  },
  users: {
    list: (query?: UserListQuery) => fetchFirstPage<UserList>(apiEndpoints.users.list(query), 100),
    borrows: (userId: string, query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      fetchFirstPage<BorrowList>(apiEndpoints.users.borrows(userId, query), 100),
  },
  fines: {
    list: (query?: FineListQuery) => fetchFirstPage<FineList>(apiEndpoints.fines.list(query), 100),
  },
  account: {
    summary: () => api.get<AccountSummary>(apiEndpoints.account.summary),
    borrows: (query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      fetchFirstPage<BorrowList>(apiEndpoints.account.borrows(query), 20),
    reservations: (query?: Pick<ReservationListQuery, "state" | "page" | "pageSize">) =>
      fetchFirstPage<ReservationList>(apiEndpoints.account.reservations(query), 20),
    fines: (query?: Pick<FineListQuery, "paid" | "type" | "page" | "pageSize">) =>
      fetchFirstPage<FineList>(apiEndpoints.account.fines(query), 20),
  },
};
