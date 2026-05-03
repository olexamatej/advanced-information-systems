# Frontend API Contract

Prepared contract only. Do not implement these endpoints yet.

This version is aligned with the pulled backend schema in
`src/backend/LibraryInformationSystem.DAL`:

- `LibraryDbContext`
- `Entities/*.cs`
- `Common/Enums/*.cs`
- current EF migration shape where it matches the entities

For a compact methods-and-paths checklist, see `docs/endpoints.md`.

The matching frontend endpoint registry lives in
`src/frontend/src/lib/api/endpoints.ts`.

## Schema Takeaways

- IDs are `Guid` / PostgreSQL `uuid`, not numbers. JSON should send them as
  strings.
- The backend uses ASP.NET Identity:
  `UserEntity : IdentityUser<Guid>` and `RoleEntity : IdentityRole<Guid>`.
  Users do not have a `role` column. Use role names from `AspNetRoles`.
- Titles use EF TPH inheritance with discriminator values `Book` and
  `Magazine`.
- `PhysicalCopyEntity` has both `Id` and `EvidenceIdentifier`, both `Guid`.
  Use `Id` as the API resource identifier and keep `EvidenceIdentifier` as a
  visible inventory/evidence value.
- `BorrowEntity` references `PhysicalCopyId`, `UserId`, `IssuedByEmployeeId`,
  and optional `ReceivedByEmployeeId`.
- `FineEntity` requires both `UserId` and `BorrowId`.
- `ReservationEntity` has no `ExpiryDate`; queue position and expiry behavior
  must be computed or added to schema later.
- There is no `ReviewEntity`, settings table, or admin activity/audit table.

## Backend Issues To Resolve Before Implementation

These are not endpoint implementations, but they affect whether the contract can
be implemented cleanly:

- API health check still imports `MySqlConnector`, while app settings,
  migrations, and Docker Compose use PostgreSQL/Npgsql.
- `FileEntity` exists and `TitleEntity` references `CoverImageId`, but the
  visible migration still has an older `CoverImage` string column and no Files
  table. Confirm/regenerate migrations before file/cover endpoints.

## Common API Rules

- Base path: `/api`
- Base URL in local development: `http://localhost:5156`
- Auth is cookie-based (`credentials: "include"`). No JWT tokens are returned.
- Dates: ISO 8601 strings.
- Enums: return enum names as strings, not numeric enum values.
- Errors: use RFC 7807 problem details where possible.

```ts
type Guid = string;

interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

## Enums

These names come from `LibraryInformationSystem.Common/Enums`.

```ts
type Genre =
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

type PhysicalCopyState =
  | "Available"
  | "Borrowed"
  | "Reserved"
  | "Lost"
  | "Damaged";

type BorrowState = "Active" | "Returned" | "Overdue" | "Lost";

type ReturnState =
  | "NotReturned"
  | "ReturnedOnTime"
  | "ReturnedLate"
  | "ReturnedDamaged";

type ReservationState = "Active" | "Fulfilled" | "Cancelled" | "Expired";

type FineType = "LateFee" | "DamageFee" | "LostItem" | "Other";
```

## DTOs

```ts
interface AuthorDto {
  id: Guid;
  name: string;
  surname: string;
}

interface FileDto {
  id: Guid;
  url: string;
  key: string;
  ownerId: Guid | null;
  uploadDate: string;
  fileType: string;
}

interface TitleDto {
  id: Guid;
  type: "Book" | "Magazine";
  titleName: string;
  publicationDate: string;
  pages: number;
  genre: Genre;
  description: string | null;
  coverImageId: Guid | null;
  coverImage: FileDto | null;
  authors: AuthorDto[];
  isbn?: string;
  issn?: string;
}

interface TitleListItemDto extends TitleDto {
  totalCopies: number;
  availableCopies: number;
  activeReservations: number;
}

interface PhysicalCopyDto {
  id: Guid;
  evidenceIdentifier: Guid;
  purchaseDate: string;
  state: PhysicalCopyState;
  titleId: Guid;
  isBorrowed: boolean;
}

interface UserDto {
  id: Guid;
  name: string;
  surname: string;
  email: string | null;
  userBanned: boolean;
  roles: string[];
}

interface BorrowDto {
  id: Guid;
  borrowTimeStamp: string;
  borrowState: BorrowState;
  returnState: ReturnState;
  dueDate: string;
  physicalCopyId: Guid;
  userId: Guid;
  issuedByEmployeeId: Guid;
  receivedByEmployeeId: Guid | null;
}

interface BorrowWithDetailsDto extends BorrowDto {
  userName: string;
  userEmail: string | null;
  issuedByEmployeeName: string;
  receivedByEmployeeName: string | null;
  titleId: Guid;
  titleName: string;
  evidenceIdentifier: Guid;
  physicalCopyState: PhysicalCopyState;
  isOverdue: boolean;
  daysOverdue: number;
  returnedLate: boolean;
}

interface ReservationDto {
  id: Guid;
  reservationTimeStamp: string;
  state: ReservationState;
  titleId: Guid;
  userId: Guid;
  queuePosition: number;
}

interface FineDto {
  id: Guid;
  amount: number;
  paid: boolean;
  payDate: string | null;
  fineType: FineType;
  description: string | null;
  userId: Guid;
  borrowId: Guid;
}
```

## Auth And Roles

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Login form | `{ email, password, rememberMe? }` | `UserDto` |
| `POST` | `/api/auth/register` | Create account | `{ name, surname, email, password }` | `UserDto` |
| `POST` | `/api/auth/logout` | Sign out | none | `204` |
| `GET` | `/api/auth/me` | Current signed-in user | none | `UserDto` |
| `POST` | `/api/auth/forgot-password` | Forgot password form | `{ email }` | `202` |
| `POST` | `/api/auth/reset-password` | Reset password form | `{ email, token, newPassword }` | `200` |
| `GET` | `/api/roles` | Admin role filter and role picker | none | `{ id: Guid, name: string }[]` |

## Catalog

Catalog endpoints are read-only views over `Titles`, `Books`, `Magazines`,
`Authors`, and `PhysicalCopies`.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/catalog/meta` | Filters/enums | none | `{ genres }` |
| `GET` | `/api/catalog/titles` | Catalog grid/list | `search`, `genre`, `type`, `availableOnly`, `page`, `pageSize`, `sort`, `direction` | `PageResult<TitleListItemDto>` |
| `GET` | `/api/catalog/titles/{titleId}` | Catalog detail | none | `TitleDto` |
| `GET` | `/api/catalog/titles/{titleId}/availability` | Availability panel | none | `{ titleId, totalCopies, availableCopies }` |

Availability should be derived from `PhysicalCopyState.Available`.

## Reservations

Reservations map directly to `ReservationEntity`.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/reservations` | Staff/admin lookup | `userId`, `titleId`, `state`, `page`, `pageSize` | `PageResult<ReservationDto>` |
| `POST` | `/api/reservations` | Reserve title | `{ titleId }` | `ReservationDto` |
| `GET` | `/api/reservations/{reservationId}` | Refresh reservation | none | `ReservationDto` |
| `POST` | `/api/reservations/{reservationId}/cancel` | Cancel reservation | none | `ReservationDto` |

Backend rules:

- `POST /api/reservations` uses the current authenticated user as `UserId`.
- Do not create duplicate `Active` reservations for the same `userId/titleId`.
- Queue position is computed from active reservations ordered by
  `ReservationTimeStamp`.
- No expiry date exists in the schema. If expiry is required, add it to
  `ReservationEntity` before exposing it.

## Account

Account endpoints are current-user projections over existing schema tables.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/account/summary` | Account hero | none | `{ user, activeBorrowCount, activeReservationCount, unpaidFineAmount }` |
| `GET` | `/api/account/borrows` | My borrows | `state`, `page`, `pageSize` | `PageResult<BorrowWithDetailsDto>` |
| `GET` | `/api/account/reservations` | My reservations | `state`, `page`, `pageSize` | `PageResult<ReservationDto>` |
| `GET` | `/api/account/fines` | My fines | `paid`, `type`, `page`, `pageSize` | `PageResult<FineDto>` |
| `POST` | `/api/account/fines/pay` | Pay selected/all fines | `{ fineIds?: Guid[] }` | `{ paidFineIds: Guid[], totalPaid: number }` |

## Borrow And Return Management

Borrows map to `BorrowEntity`.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/borrows` | Employee borrow list | `search`, `userId`, `titleId`, `physicalCopyId`, `state`, `page`, `pageSize` | `PageResult<BorrowWithDetailsDto>` |
| `POST` | `/api/borrows` | New borrow | `{ userId, physicalCopyId, dueDate }` | `BorrowWithDetailsDto` |
| `GET` | `/api/borrows/{borrowId}` | Refresh borrow row | none | `BorrowWithDetailsDto` |
| `POST` | `/api/borrows/{borrowId}/return` | Process return | `{ physicalCopyState?: "Available" \| "Damaged" \| "Lost" }` | `BorrowWithDetailsDto` |

Backend rules:

- `IssuedByEmployeeId` is the current authenticated employee.
- `ReceivedByEmployeeId` is set by the return endpoint.
- New borrow should fail when user is banned, copy state is not `Available`, or
  user exceeds borrowing rules.
- `BorrowState` is lifecycle state. Overdue status is returned as derived
  fields (`isOverdue`, `daysOverdue`, `returnedLate`) instead of being used as
  the lifecycle value.
- Return should set `BorrowState = Returned`, derive `ReturnState` from the due
  date (`ReturnedOnTime` or `ReturnedLate`), and update physical copy state
  separately so late and damaged can both be represented.
- If a fine is generated, create `FineEntity` with both `UserId` and
  `BorrowId`.

## Inventory, Titles, Copies

These endpoints back `/employee/books`.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/inventory/titles` | Staff title list | same query as catalog | `PageResult<TitleListItemDto>` |
| `POST` | `/api/inventory/titles` | Add title | `TitleUpsertRequest` | `TitleDto` |
| `GET` | `/api/inventory/titles/{titleId}` | Edit title | none | `TitleDto` |
| `PUT` | `/api/inventory/titles/{titleId}` | Save title | `TitleUpsertRequest` | `TitleDto` |
| `DELETE` | `/api/inventory/titles/{titleId}` | Delete title | none | `204` |
| `GET` | `/api/inventory/titles/{titleId}/copies` | Manage title copies | none | `PhysicalCopyDto[]` |
| `GET` | `/api/inventory/copies` | Copy lookup | `titleId`, `evidenceIdentifier`, `availableOnly`, `state`, `search`, `page`, `pageSize` | `PageResult<PhysicalCopyDto>` |
| `POST` | `/api/inventory/copies` | Add copy | `{ titleId, evidenceIdentifier?, purchaseDate?, state }` | `PhysicalCopyDto` |
| `GET` | `/api/inventory/copies/{physicalCopyId}` | Refresh copy | none | `PhysicalCopyDto` |
| `PATCH` | `/api/inventory/copies/{physicalCopyId}` | Update copy | `{ evidenceIdentifier?, purchaseDate?, state? }` | `PhysicalCopyDto` |
| `DELETE` | `/api/inventory/copies/{physicalCopyId}` | Delete copy | none | `204` |

```ts
interface TitleUpsertRequest {
  type: "Book" | "Magazine";
  titleName: string;
  publicationDate: string;
  pages: number;
  genre: Genre;
  description?: string | null;
  coverImageId?: Guid | null;
  authorIds: Guid[];
  isbn?: string;
  issn?: string;
}
```

## Authors

Authors map to `AuthorEntity` and its many-to-many relation with titles.

> Note: the backend `GET /api/authors` endpoint currently accepts `page` and
> `pageSize` only. Adding `search` to the backend query model would let the
> frontend filter authors server-side.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/authors` | Author picker/list | `search`, `page`, `pageSize` | `PageResult<AuthorDto>` |
| `POST` | `/api/authors` | Add author | `{ name, surname }` | `AuthorDto` |
| `GET` | `/api/authors/{authorId}` | Refresh author | none | `AuthorDto` |
| `PUT` | `/api/authors/{authorId}` | Edit author | `{ name, surname }` | `AuthorDto` |
| `DELETE` | `/api/authors/{authorId}` | Delete author | none | `204` |

## Users

Users map to ASP.NET Identity users and roles.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/users` | Staff/admin user list | `search`, `banned`, `role`, `page`, `pageSize` | `PageResult<UserWithStatsDto>` |
| `POST` | `/api/users` | Admin create user | `{ name, surname, email, password, roleNames?: string[] }` | `UserDto` |
| `GET` | `/api/users/{userId}` | User detail refresh | none | `UserWithStatsDto` |
| `PATCH` | `/api/users/{userId}` | Edit user fields | `{ name?, surname?, email?, userBanned? }` | `UserDto` |
| `POST` | `/api/users/{userId}/ban` | Ban user | `{ reason? }` | `UserDto` |
| `POST` | `/api/users/{userId}/unban` | Unban user | none | `UserDto` |
| `PUT` | `/api/users/{userId}/roles` | Replace user roles | `{ roleNames: string[] }` | `UserDto` |
| `GET` | `/api/users/{userId}/borrows` | User detail modal | `state`, `page`, `pageSize` | `PageResult<BorrowWithDetailsDto>` |
| `GET` | `/api/users/{userId}/reservations` | User reservation history | `state`, `page`, `pageSize` | `PageResult<ReservationDto>` |
| `GET` | `/api/users/{userId}/fines` | User fines | `paid`, `type`, `page`, `pageSize` | `PageResult<FineDto>` |

```ts
interface UserWithStatsDto extends UserDto {
  activeBorrows: number;
  totalBorrows: number;
  overdueBorrows: number;
  activeReservations: number;
  unpaidFines: number;
  unpaidAmount: number;
}
```

## Fines

Fines map to `FineEntity`.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/fines` | Admin fee list | `search`, `userId`, `borrowId`, `paid`, `type`, `page`, `pageSize` | `PageResult<FineWithDetailsDto>` |
| `POST` | `/api/fines` | Admin add fine | `{ userId, borrowId, amount, fineType, description? }` | `FineDto` |
| `GET` | `/api/fines/{fineId}` | Refresh fine | none | `FineWithDetailsDto` |
| `PATCH` | `/api/fines/{fineId}` | Edit fine | `{ amount?, description? }` | `FineDto` |
| `POST` | `/api/fines/{fineId}/waive` | Waive fine | `{ reason }` | `FineDto` |
| `POST` | `/api/fines/{fineId}/pay` | Mark paid | none | `FineDto` |

```ts
interface FineWithDetailsDto extends FineDto {
  userName: string;
  userEmail: string | null;
  borrowTitleName: string;
}
```

Backend rules:

- `POST /api/fines` must verify `borrowId` belongs to `userId`.
- Pay/waive should set `Paid = true` and `PayDate` to current UTC time.
- If unpaid fines need `payDate: null`, change `FineEntity.PayDate` to
  nullable before implementing.

## Reports

Reports are read-only aggregations over the current schema.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/reports/library-statistics` | `/employee/statistics` | `range=week\|month\|year\|all` | `LibraryStatisticsDto` |
| `GET` | `/api/reports/admin-dashboard` | `/admin` overview | none | `AdminDashboardDto` |

`LibraryStatisticsDto` should include:

- counts for titles, books, magazines, physical copies
- physical copy state counts
- user counts and banned count
- borrow counts by state
- reservation counts by state
- fine counts and paid/unpaid totals
- genre distribution
- most borrowed titles

## Files

`FileEntity` exists and `TitleEntity` references `CoverImageId`, but the current
implementation uses a presigned-URL flow rather than direct multipart upload.

| Method | Endpoint | Frontend use | Body/query | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/api/files` | Request upload URL | `{ fileName, contentType }` | `{ presignedUrl, fileId }` |
| `GET` | `/api/files/{fileId}` | File metadata | none | `FileDto` |
| `DELETE` | `/api/files/{fileId}` | Delete file | none | `204` |

## Not In Current Schema

These should not be added to the DB-aligned endpoint list until the schema is
extended:

- Reviews and ratings: add `ReviewEntity` first.
- System settings: add a settings/config table or keep values in app settings.
- Admin activity feed: add an audit/activity table.
- Reservation expiry date: add `ExpiryDate` to `ReservationEntity` if the UI
  must show exact expiry.

## Recommended Backend Build Order

1. Fix provider alignment: PostgreSQL/Npgsql should be used consistently in the
   API, DAL, migrations, Docker Compose, and health check.
2. Confirm or regenerate the migration for `FileEntity` and
   `TitleEntity.CoverImageId`.
3. Implement auth/session and role reads.
4. Implement catalog read endpoints.
5. Implement account and reservation endpoints.
6. Implement borrow/return endpoints.
7. Implement inventory titles/copies and authors.
8. Implement users/roles and fines.
9. Implement report aggregations.
