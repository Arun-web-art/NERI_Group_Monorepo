# NERI Group — Backend (Next.js 14 + Prisma + Supabase)

Production-grade backend for the NERI Group Sports Analytics marketing site.
Deploys to **Vercel**. Frontend stays on Lovable and calls these endpoints via `fetch`.

## Stack
- Next.js 14 (App Router, Route Handlers, Node runtime)
- Prisma 5 + Supabase Postgres (pooled via PgBouncer)
- Zod validation
- Cloudflare Turnstile (anti-spam)
- Upstash Redis sliding-window rate limiting
- Resend (waitlist confirmations + internal lead notifications to Gmail)
- PostHog (server-side product analytics)
- Sentry (error monitoring)

## Endpoints (all `POST`, CORS-enabled)
| Path | Purpose | Rate limit |
|---|---|---|
| `/api/early-access` | Waitlist signup (unique by email) | 5/min/IP |
| `/api/contact` | Contact inquiries | 3/min/IP |
| `/api/newsletter` | Newsletter signup (unique by email) | 5/min/IP |
| `/api/analytics` | Anonymous event tracking | 60/min/IP |
| `/api/health` | DB health probe (GET) | — |

## Setup

```bash
cp .env.example .env.local
# fill in values
npm install
npm run db:generate
npm run dev
```

> For Prisma migrations, use `npm run db:migrate` after `.env.local` is populated. Local Prisma CLI uses `.env.local` for consistency with Next.js development.

## Required environment variables

The backend requires the following production variables:

- `DATABASE_URL`
- `DIRECT_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `POSTHOG_API_KEY`
- `POSTHOG_HOST`
- `SENTRY_DSN`
- `TURNSTILE_SECRET_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM`
- `INTERNAL_NOTIFY_EMAIL`
- `IP_HASH_SALT`
- `ALLOWED_ORIGINS`

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Import the project into Vercel or run `vercel link` from this directory.
3. Configure production environment variables in Vercel exactly as defined in `.env.example`.
4. Set the production domain to `api.neri.group`.
5. Deploy the backend.
6. After the first deployment, run `npm run db:migrate` from a trusted environment with access to Supabase.
7. In your frontend, set `VITE_API_BASE_URL=https://api.neri.group`.

## Database

Tables match Prisma schema. If your existing Supabase tables differ, either:
- run `bunx prisma db pull` then reconcile, or
- run `bunx prisma migrate deploy` to apply the schema in `prisma/schema.prisma`.

Unique constraint on `early_access_users.email` and `newsletter_subscribers.email`
prevents duplicates; the API returns `{ ok: true, duplicate: true }` so the UI
shows the same success state.

## Security checklist
- ✅ Zod input validation on every endpoint
- ✅ Turnstile server-side verification
- ✅ Per-IP sliding-window rate limiting (Upstash)
- ✅ Honeypot field (`website`) — bots that fill it get 400
- ✅ IP hashed (SHA-256 + salt) — never stored raw
- ✅ CORS allowlist via `ALLOWED_ORIGINS`
- ✅ Service role key never exposed to client
- ✅ Errors captured in Sentry, never leaked to client

## Folder structure
```
src/
  app/api/                # Route Handlers (one folder per endpoint)
  lib/
    env.ts                # Zod-validated env
    prisma.ts             # Prisma singleton
    cors.ts               # CORS helpers
    ratelimit.ts          # Upstash limiter factory
    turnstile.ts          # Server-side verification
    resend.ts             # Email senders
    posthog.ts            # Event capture
    schemas.ts            # Shared Zod schemas
prisma/schema.prisma
```
