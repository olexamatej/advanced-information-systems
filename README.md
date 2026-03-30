# Library Information System

Minimal starter only:

- Backend: ASP.NET Core (.NET 10)
- Frontend: Next.js + React + TypeScript (pnpm)
- Database: MySQL 8.4 (Docker Compose)

## Run

```bash
cp .env.example .env
cp src/frontend/.env.example src/frontend/.env.local

docker compose up -d mysql

dotnet restore src/backend/LibraryInformationSystem.Api/LibraryInformationSystem.Api.csproj
dotnet run --project src/backend/LibraryInformationSystem.Api

pnpm --dir src/frontend install
pnpm --dir src/frontend dev
```

## URLs

- Frontend: http://localhost:3000
- Backend health: http://localhost:5156/api/health
- Backend OpenAPI: http://localhost:5156/openapi/v1.json
