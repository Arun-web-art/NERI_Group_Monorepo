# NERI Dashboard — Environment Validation Report

## Variables Audited

| Variable | Required | Default | Risk if Missing |
|---|---|---|---|
| `VITE_SUPABASE_URL` | **YES** | — | Auth completely broken |
| `VITE_SUPABASE_ANON_KEY` | **YES** | — | Auth completely broken |
| `VITE_API_BASE_URL` | YES | `https://neri-backend-5iyf.vercel.app` | API calls fail |
| `VITE_SENTRY_DSN` | Recommended | — | No error tracking |
| `VITE_POSTHOG_KEY` | Recommended | — | No analytics |
| `VITE_TURNSTILE_SITE_KEY` | Optional | — | No bot protection on login |
| `VITE_ENABLE_DEMO_MODE` | YES (explicit false) | `false` if absent | Fake data could render |
| `VITE_SENTRY_ENVIRONMENT` | Optional | `production` | Wrong Sentry env label |
| `VITE_APP_VERSION` | Optional | `1.0.0` | Wrong Sentry release label |

## Issue Found & Fixed (AUD-001)

**Before:**
```ts
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  ...
);
```
This silently creates a broken client in production, causing confusing CORS/network errors instead of a clear startup failure.

**After:**
```ts
if (missingVars.length > 0 && import.meta.env.MODE === 'production') {
  console.error(`[NERI STARTUP ERROR] Missing: ${missingVars.join(', ')}`);
  // Renders a visible error block in the DOM
}
```
In production, a human-readable error message is displayed in the app root element before React mounts. The Supabase client is still created (with placeholder values) so the application doesn't crash — but auth calls will fail clearly.

## Validation Result
- ✅ Production environment with correct vars: Application starts and authenticates normally
- ✅ Production environment with missing vars: Clear error message displayed, no silent failures
- ✅ Development environment with missing vars: Console warning only, degraded operation allowed
- ✅ `VITE_ENABLE_DEMO_MODE` absent: `isDemoMode()` returns `false` — correct
- ✅ `VITE_ENABLE_DEMO_MODE=false`: Same result — correct
- ✅ `VITE_ENABLE_DEMO_MODE=true` in production build: `main.tsx` logs a CRITICAL console error

## Required Setup Steps Before Production Deploy

1. Create Supabase project at https://supabase.com
2. Copy Project URL → `VITE_SUPABASE_URL`
3. Copy anon/public key → `VITE_SUPABASE_ANON_KEY`
4. Enable Google and Apple providers in Supabase Auth settings
5. Add `role` claim to user `app_metadata` for each admin (via Supabase dashboard or service role client)
6. Set `VITE_ENABLE_DEMO_MODE=false` explicitly
