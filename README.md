# Library Information System

Minimal starter only:

- Backend: ASP.NET Core (.NET 10)
- Frontend: Next.js + React + TypeScript (pnpm)
- Database: PostgreSQL 15 (Docker Compose)
- Object Storage: MinIO (Docker Compose)

## Run

```bash
cp .env.example .env
cp src/frontend/.env.example src/frontend/.env.local

docker compose up -d postgres minio

dotnet restore src/backend/LibraryInformationSystem.Api/LibraryInformationSystem.Api.csproj
dotnet run --project src/backend/LibraryInformationSystem.Api

pnpm --dir src/frontend install
pnpm --dir src/frontend dev
```

## URLs

- Frontend: http://localhost:3000
- Backend health: http://localhost:5156/api/health
- Backend OpenAPI: http://localhost:5156/openapi/v1.json
- MinIO console: http://localhost:9001

## Local Configuration

The committed PostgreSQL and MinIO values are demo-only Docker Compose defaults for local development. Override sensitive values outside git with environment variables such as `ConnectionStrings__DefaultConnection`, `Minio__AccessKey`, `Minio__SecretKey`, and `Minio__BucketName`, or with ASP.NET user-secrets. Do not commit SMTP credentials, production database passwords, production MinIO secrets, or machine-specific `.env` files.

## Email for SMTP

URL:        https://ethereal.email/
Name:       Lila McGlynn
Emial:      lila20@ethereal.email
Password: 	wTxhGueBcbAhTWyGU6
