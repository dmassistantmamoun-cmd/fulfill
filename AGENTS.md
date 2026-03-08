# AGENTS.md

## Cursor Cloud specific instructions

This is a **Next.js 16** (App Router) + **Prisma 7** + **PostgreSQL 16** application (AEM Ops Console). See `README.md` for full project structure and available scripts.

### Services

| Service | How to run | Port |
|---------|-----------|------|
| Next.js dev server | `npm run dev` | 3000 |
| PostgreSQL | `sudo pg_ctlcluster 16 main start` | 5432 |

PostgreSQL must be running before starting the dev server or running any Prisma commands.

### Key caveats

- **Database credentials**: The `.env` file must contain `DATABASE_URL` pointing to a local PostgreSQL instance. The format is `postgresql://ubuntu:password@localhost:5432/aem_ops_console?schema=public`.
- **Prisma client generation**: After `npm install`, you must run `npx prisma generate` to produce the generated client at `src/generated/prisma/` (gitignored). The app will fail to compile without it.
- **Seeding**: Run `npm run db:seed` to populate mock data. Without it, the dashboard and list pages will be empty.
- **Lint**: `npm run lint` has 2 pre-existing `react-hooks/set-state-in-effect` errors in `src/app/anomalies/page.tsx` and `src/app/finance/page.tsx`. These are not regressions.
- **Database migrations**: Run `npx prisma migrate dev` to apply migrations. This also generates the Prisma client.
