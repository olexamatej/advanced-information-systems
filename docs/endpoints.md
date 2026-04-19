# Endpoints

Compact list of backend endpoints requested by the frontend, aligned with the
current EF schema in `src/backend/LibraryInformationSystem.DAL`.

Detailed payloads, DTOs, schema notes, and known gaps are in
`docs/frontend-api-contract.md`.

Base URL in local development: `http://localhost:5156`

Base path: `/api`

IDs in path parameters are PostgreSQL `uuid` / C# `Guid` values.

## Health

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/health` |

## Auth And Roles

| Method | Endpoint |
| --- | --- |
| `POST` | `/api/auth/login` |
| `POST` | `/api/auth/register` |
| `POST` | `/api/auth/logout` |
| `GET` | `/api/auth/me` |
| `POST` | `/api/auth/forgot-password` |
| `GET` | `/api/roles` |

## Catalog

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/catalog/meta` |
| `GET` | `/api/catalog/titles` |
| `GET` | `/api/catalog/titles/{titleId}` |
| `GET` | `/api/catalog/titles/{titleId}/availability` |

## Reservations

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/reservations` |
| `POST` | `/api/reservations` |
| `GET` | `/api/reservations/{reservationId}` |
| `POST` | `/api/reservations/{reservationId}/cancel` |

## Account

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/account/summary` |
| `GET` | `/api/account/borrows` |
| `GET` | `/api/account/reservations` |
| `GET` | `/api/account/fines` |
| `POST` | `/api/account/fines/pay` |

## Borrow And Return

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/borrows` |
| `POST` | `/api/borrows` |
| `GET` | `/api/borrows/{borrowId}` |
| `POST` | `/api/borrows/{borrowId}/return` |

## Inventory

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/inventory/titles` |
| `POST` | `/api/inventory/titles` |
| `GET` | `/api/inventory/titles/{titleId}` |
| `PUT` | `/api/inventory/titles/{titleId}` |
| `DELETE` | `/api/inventory/titles/{titleId}` |
| `GET` | `/api/inventory/titles/{titleId}/copies` |
| `GET` | `/api/inventory/copies` |
| `POST` | `/api/inventory/copies` |
| `GET` | `/api/inventory/copies/{physicalCopyId}` |
| `PATCH` | `/api/inventory/copies/{physicalCopyId}` |
| `DELETE` | `/api/inventory/copies/{physicalCopyId}` |

## Authors

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/authors` |
| `POST` | `/api/authors` |
| `GET` | `/api/authors/{authorId}` |
| `PUT` | `/api/authors/{authorId}` |
| `DELETE` | `/api/authors/{authorId}` |

## Users

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/users` |
| `POST` | `/api/users` |
| `GET` | `/api/users/{userId}` |
| `PATCH` | `/api/users/{userId}` |
| `POST` | `/api/users/{userId}/ban` |
| `POST` | `/api/users/{userId}/unban` |
| `PUT` | `/api/users/{userId}/roles` |
| `GET` | `/api/users/{userId}/borrows` |
| `GET` | `/api/users/{userId}/reservations` |
| `GET` | `/api/users/{userId}/fines` |

## Fines

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/fines` |
| `POST` | `/api/fines` |
| `GET` | `/api/fines/{fineId}` |
| `PATCH` | `/api/fines/{fineId}` |
| `POST` | `/api/fines/{fineId}/waive` |
| `POST` | `/api/fines/{fineId}/pay` |

## Reports

| Method | Endpoint |
| --- | --- |
| `GET` | `/api/reports/library-statistics` |
| `GET` | `/api/reports/admin-dashboard` |

## Files

Use these only after the `FileEntity` migration is confirmed.

| Method | Endpoint |
| --- | --- |
| `POST` | `/api/files` |
| `GET` | `/api/files/{fileId}` |
| `DELETE` | `/api/files/{fileId}` |

## Not In Current Schema

These frontend ideas should not be implemented as endpoints until the backend
schema supports them:

- Reviews and ratings: no `ReviewEntity` or review table.
- System settings: no settings table.
- Admin activity feed: no audit/activity table.
- Reservation expiry date: `ReservationEntity` has state and timestamp, but no
  expiry column.
