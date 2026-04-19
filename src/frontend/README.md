# Frontend

Next.js 16 + React 19 + TypeScript frontend for the library information system.

## Run

1. Copy `.env.example` to `.env.local`.
2. Start the app:

```bash
pnpm dev
```

The app runs on http://localhost:3000.

## Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: Backend URL (default expected backend: http://localhost:5156)

## Backend API Contract

- Endpoint checklist: `../../docs/endpoints.md`
- Full frontend API needs: `../../docs/frontend-api-contract.md`
- Importable endpoint registry: `src/lib/api/endpoints.ts`
