# Advanced Information Systems

A FIT BUT team project for managing a library catalog, loans, reservations, and fines. It uses ASP.NET Core, Next.js, PostgreSQL, and MinIO.

1. Copy `.env.example` to `.env` and set your PostgreSQL password and MinIO credentials.
2. Run `docker compose up --build` and open http://localhost:3000.

For local demos, set `DEMO_SEED_PASSWORD` before first startup to load sample data and enable the seeded accounts defined in `TestingSeeds.cs`.
