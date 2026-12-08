# Orders Admin

Back office for managing orders, customers and staff.

## Stack

Next.js (App Router) · TypeScript · SQLite with Drizzle ORM · Zod · Tailwind CSS · Vitest

No database server or other service is needed.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database is created, migrated and filled with demo data on
first start.

| Role  | Email             | Password     |
| ----- | ----------------- | ------------ |
| Admin | admin@example.com | Passw0rd!123 |
| Staff | staff@example.com | Passw0rd!123 |

Demo accounts are for local development only. Demo data is never loaded in production unless
`SEED_ON_EMPTY=true`.

## Commands

| Command               | What it does                                 |
| --------------------- | -------------------------------------------- |
| `npm test`            | Unit and API tests (in-memory database)      |
| `npm run check`       | Lint, type check, tests and production build |
| `npm run db:generate` | Create a migration after a schema change     |
| `npm run db:reset`    | Recreate the database with demo data         |

## Layout

```
src/
  app/          Pages and API route handlers (thin)
  components/   UI, grouped by feature
  modules/      Business logic: schemas, services, repositories
  db/           Schema, connection and demo data
  server/       Request and page helpers (auth, validation, errors)
  lib/          Framework-free utilities
drizzle/        SQL migrations, applied automatically on start
tests/          Unit and API tests
```

## Conventions

- Route handlers validate with Zod and call a service; they hold no business logic.
- Wrap handlers in `publicRoute`, `userRoute` or `adminRoute`.
- Writes use JSON bodies. Non-JSON writes are rejected.
- Money is stored as integer cents; timestamps as UTC milliseconds.
- Change the database through a new migration; never edit an applied one.
- Outgoing email goes through `Mailer`; in this setup messages appear under **Email log**.
