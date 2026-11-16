# Solvance Client Portal

Standalone Next.js app for client project spaces and Sam’s admin inbox.

## Local setup

1. Copy `.env.example` to `.env.local` and fill in values (Neon pooled `DATABASE_URL` required).
2. Install and migrate:

```bash
cd portal
npm install
npm run db:push
npm run seed:admin
npm run seed:demo   # refuse to run in production
npm run dev
```

Open [http://localhost:3000/login](http://localhost:3000/login). On localhost you get one-click **Dev only** buttons (admin + demo clients) so you can skip magic links. Without `RESEND_API_KEY`, real magic links still print to the server console.

**Documents:** uploads work locally under `portal/.data/files`. Set `BLOB_READ_WRITE_TOKEN` to use Vercel Blob in production.

**CRM:** Admin → Clients is the ops roster (contacts, private notes, activity, waiting-on-them counts).

## Scripts

- `npm run db:generate` / `db:push` / `db:migrate` — Drizzle schema
- `npm run seed:admin` — create `ADMIN_EMAIL` as admin
- `npm run seed:demo` — two demo organisations (dev only)
- `npm test` — cross-client isolation tests (needs `TEST_DATABASE_URL`)

## Deploy (needs approval)

Create a second Vercel project with Root Directory `portal`, set env vars, attach `portal.solvance.net`, run migrations and `seed:admin` against production. Do not run `seed:demo` there.
