# NERI Group Monorepo Migration Report

## Summary

Converted the existing NERI frontend, dashboard, and backend into a Turborepo + pnpm workspace monorepo without rewriting business logic.

## Application Layout

- `apps/web`: Next.js 15 public/subscriber frontend, served locally on `http://127.0.0.1:3000`.
- `apps/dashboard`: Vite React dashboard, served locally on `http://127.0.0.1:3001`.
- `apps/api`: Next.js API/backend, served locally on `http://127.0.0.1:4000`.

## Shared Packages

- `packages/types`: shared Zod schemas and TypeScript contracts for NERI cards, proof data, auth, subscription, and dashboard API response shapes.
- `packages/config`: shared URL/environment normalization helpers.
- `packages/auth`: shared subscriber auth mapping and subscriber role helpers.
- `packages/analytics`: shared frontend analytics event helper.

## Integration Changes

- Web API base URL now defaults to `http://localhost:4000` through `NEXT_PUBLIC_API_BASE_URL`.
- Dashboard API base URL now defaults to `http://localhost:4000` through `VITE_API_BASE_URL` and `VITE_DASHBOARD_API_URL`.
- Web auth, middleware, services, hooks, and stores now consume shared workspace packages where their data shapes match.
- Dashboard keeps its existing admin-specific role mapper to preserve dashboard RBAC semantics.
- Added API compatibility endpoint `POST /api/leads/subscribe`, using existing newsletter validation, CORS, rate limiting, Turnstile verification, Prisma model, Sentry logging, and duplicate handling.

## Tooling Cleanup

- Removed per-app lockfiles so the monorepo has a single pnpm lockfile.
- Removed copied stale web starter artifacts: Vite API client folder, legacy forms folder, legacy `components/neri`, and stale stylesheet.
- Removed obsolete web Vite/TanStack tooling from `apps/web/package.json`.
- Added root `turbo.json`, `pnpm-workspace.yaml`, root `.env.example`, `.npmrc`, and `scripts/e2e-smoke.mjs`.
- Configured Next apps to transpile local `@neri/*` packages and trace from the monorepo root.

## Environment Variables

Existing app-level `.env.example` files were preserved and adjusted for local monorepo defaults. Production deployments should continue to set app-specific variables in the target hosting platform.

Required for full local backend validation:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TURNSTILE_SECRET_KEY`
- `ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001`

## Deployment Model

Each app can deploy independently from the same repository:

- Web deploy root: `apps/web`
- Dashboard deploy root: `apps/dashboard`
- API deploy root: `apps/api`

Shared packages remain workspace dependencies and are consumed by each app during build.

## Verification Plan

Run:

```bash
corepack prepare pnpm@9.15.4 --activate
pnpm install
pnpm build
pnpm dev
pnpm test:e2e
```

The smoke test checks API, web, and dashboard reachability. API health accepts HTTP `503` as "reachable but missing DB/env" so missing production credentials are reported explicitly.

## Verification Results

- `pnpm install`: passed; root `pnpm-lock.yaml` generated.
- `pnpm build`: passed for `@neri/types`, `@neri/config`, `@neri/analytics`, `@neri/auth`, `@neri/api`, `@neri/web`, and `@neri/dashboard`.
- Local dev servers: API and dashboard started on `127.0.0.1:4000` and `127.0.0.1:3001`.
- Web local validation used `127.0.0.1:3002` because port `3000` was intermittently occupied in the sandbox; the repo default remains `127.0.0.1:3000`.
- `pnpm test:e2e` with `E2E_WEB_URL=http://127.0.0.1:3002`: passed.
- API health returned HTTP `503` because `DATABASE_URL` is not present in this local environment. This confirms the API server is reachable, but full DB-backed validation needs the real PostgreSQL/Supabase env file.

## Remaining Backend Contract Gaps

The supplied backend schema currently includes early access, contact inquiries, newsletter subscribers, and analytics events. It does not yet include persistent models/routes for cards, proof wall history, dashboard admin CRUD, or subscriber subscription state. The frontend and dashboard are now correctly wired to the API app, but those product data endpoints still need backend implementation before live card/proof/dashboard data can be fully persisted from the dashboard into the public frontend.
