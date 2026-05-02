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
 * Fetch ALL pages for a given path by looping through paginated results.
 * WARNING: This can be slow and memory-intensive for large datasets.
 * Only use this for small, bounded reference data (e.g. author dropdowns).
 * For large lists, use getPage directly with server-side filtering.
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
      fetchAllPages<TitleList>(apiEndpoints.catalog.titles(query)),
  },
  inventory: {
    listTitles: (query?: CatalogTitlesQuery) =>
      fetchAllPages<TitleList>(apiEndpoints.inventory.titles(query)),
    listCopies: (query?: InventoryCopiesQuery) =>
      fetchAllPages<PhysicalCopyDetail>(apiEndpoints.inventory.copies(query)),
    listTitleCopies: (titleId: string) =>
      fetchAllPages<PhysicalCopyDetail>(apiEndpoints.inventory.titleCopies(titleId)),
  },
  authors: {
    list: () => fetchAllPages<AuthorList>(apiEndpoints.authors.list()),
  },
  borrows: {
    list: (query?: BorrowListQuery) =>
      fetchAllPages<BorrowList>(apiEndpoints.borrows.list(query)),
    create: (body: { userId: string; physicalCopyId: string; dueDate: string }) =>
      api.post<BorrowDetail>(apiEndpoints.borrows.create, body),
    returnBorrow: (
      borrowId: string,
      body: { returnState?: string; physicalCopyState?: string },
    ) => api.post<BorrowDetail>(apiEndpoints.borrows.returnBorrow(borrowId), body),
  },
  users: {
    list: (query?: UserListQuery) => fetchAllPages<UserList>(apiEndpoints.users.list(query)),
    borrows: (userId: string, query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      fetchAllPages<BorrowList>(apiEndpoints.users.borrows(userId, query)),
  },
  fines: {
    list: (query?: FineListQuery) => fetchAllPages<FineList>(apiEndpoints.fines.list(query)),
  },
  account: {
    summary: () => api.get<AccountSummary>(apiEndpoints.account.summary),
    borrows: (query?: Pick<BorrowListQuery, "state" | "page" | "pageSize">) =>
      fetchAllPages<BorrowList>(apiEndpoints.account.borrows(query)),
    reservations: (query?: Pick<ReservationListQuery, "state" | "page" | "pageSize">) =>
      fetchAllPages<ReservationList>(apiEndpoints.account.reservations(query)),
    fines: (query?: Pick<FineListQuery, "paid" | "type" | "page" | "pageSize">) =>
      fetchAllPages<FineList>(apiEndpoints.account.fines(query)),
  },
};
