# api-gateway

Sinachi Health data API: NestJS 11 + Prisma 7 (driver adapter `@prisma/adapter-better-sqlite3`).
Runs on a local SQLite file, so nothing else (Docker, Postgres, RabbitMQ) is needed.

## Run

```bash
cd services/api-gateway
cp .env.example .env        # then set JWT_SECRET (openssl rand -hex 32)
pnpm install                # also runs `prisma generate`
pnpm db:setup               # apply migrations + seed demo data
pnpm dev                    # http://localhost:4000/api
```

Demo logins (password `sinachi-demo`): `ashley@sinachi.com` (patient, all workspaces),
`damian.lewis@sinachi.com` (doctor), `admin@sinachi.com` (admin, Adaeze Okafor).

| Script | What it does |
| --- | --- |
| `pnpm dev` | Watch mode on `PORT` (default 4000) |
| `pnpm build` / `pnpm start:prod` | Compile to `dist/` and run it |
| `pnpm db:setup` | `prisma migrate dev`, generate, seed |
| `pnpm db:seed` | Replace all rows with fresh demo data (dates re-anchored to today) |
| `pnpm db:reset` | Drop and recreate the database, then seed |
| `pnpm test` / `pnpm test:e2e` | Unit tests / smoke test against the local DB |

## Layout

- `prisma/schema.prisma`: data model; `prisma/seed.ts` plus `prisma/seed-data/*`: demo data copied from the app mocks.
- `src/<module>`: auth (global `JwtAuthGuard` + `RolesGuard`, `@Public()`, `@Roles()`, `@CurrentUser()`),
  patients, appointments, prescriptions, notifications, providers, orders (+ products), settings, admin, health.
- `src/generated/prisma`: generated client (git-ignored).

## Moving to Postgres

1. In `prisma/schema.prisma` set `provider = "postgresql"`.
2. Set `DATABASE_URL=postgresql://…`.
3. `pnpm add @prisma/adapter-pg` (`src/prisma/create-adapter.ts` picks the adapter from the URL).
4. SQLite migrations don't carry over: delete `prisma/migrations`, then run `pnpm db:setup`.
