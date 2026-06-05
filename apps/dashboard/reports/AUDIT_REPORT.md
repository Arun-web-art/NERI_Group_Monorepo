# NERI Dashboard — Audit Report
**Sprint:** Production Stabilization
**Date:** Generated post-enterprise-hardening sprint
**Auditor:** Principal Architect / Security Engineer

---

## Summary

Total issues found: **14**
- Critical: 1
- High: 3
- Medium: 6
- Low: 4

---

## Issues

### AUD-001 — Supabase placeholder fallback silently initializes broken client
**Severity:** HIGH
**File:** `src/lib/supabase.ts`
**Lines:** 11–12
**Description:** When `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` are absent, the Supabase client is created with `'https://placeholder.supabase.co'` and `'placeholder'`. This means auth calls will fail silently with network errors rather than a clear startup error. In production an engineer could miss a missing env var and get confusing CORS/network errors instead of a clear misconfiguration message.
**Recommendation:** Replace placeholder fallback with explicit `throw` in production mode, or early-exit with a hard error UI. In dev/test mode, allow degraded operation with a warning.
**Status:** TO FIX

---

### AUD-002 — Malformed shell-expansion directories in src/
**Severity:** HIGH
**File:** `src/{components/` and `src/{components/{ui,layout,charts,cards},pages,services,hooks,store,types,lib,styles}/`
**Description:** Two directories were created by an unquoted bash brace-expansion command that was interpreted by a non-bash shell. They are empty and not referenced anywhere in the source tree or build system. However their presence is a hygiene risk — a confused import resolver could theoretically match them.
**Recommendation:** Remove after verifying zero references and confirming build passes without them.
**Status:** TO FIX (CLEANUP)

---

### AUD-003 — `DashboardLayout` has redundant auth check duplicating `ProtectedRoute`
**Severity:** MEDIUM
**File:** `src/components/layout/DashboardLayout.tsx`
**Lines:** 6–10
**Description:** `DashboardLayout` independently checks `isAuthenticated` and redirects to `/login`. `App.tsx` already wraps the `/dashboard` route with `<ProtectedRoute>` → `<SessionGuard>`. The `DashboardLayout` check is dead code that could cause confusion if the outer guard is ever refactored. However it is harmless and provides defence-in-depth, so the risk is low.
**Recommendation:** No code change required. Document the intentional defence-in-depth pattern.
**Status:** DOCUMENTED — NO CHANGE

---

### AUD-004 — Token key `'neri_dashboard_token'` is a bare string repeated across 9 locations
**Severity:** MEDIUM
**File:** `src/store/index.ts`, `src/services/api.ts`, `src/services/authService.ts`, `src/services/auditService.ts`
**Description:** The localStorage key `'neri_dashboard_token'` is used in 9 places with no shared constant. A typo in any one location would silently break auth. The Supabase key `'neri_supabase_auth'` is separate and correct.
**Recommendation:** Extract to a single `TOKEN_KEY` constant in a shared `lib/constants.ts` file. Import everywhere.
**Status:** TO FIX

---

### AUD-005 — `import React from 'react'` at bottom of `App.tsx`
**Severity:** LOW
**File:** `src/App.tsx`
**Line:** 106
**Description:** The React import is placed at the bottom of the file — after all function definitions. This works because JS hoists imports, but it violates convention and will confuse IDEs and linters.
**Recommendation:** Move to line 1.
**Status:** TO FIX

---

### AUD-006 — `import type { UserRole }` in `RouteGuards.tsx` is unused
**Severity:** LOW
**File:** `src/components/guards/RouteGuards.tsx`
**Line:** 3
**Description:** `UserRole` is imported but never referenced in the file. TypeScript strict mode would flag this with `--noUnusedLocals`. The current tsconfig has `noUnusedLocals: false` so it doesn't block build, but it is dead code.
**Recommendation:** Remove unused import.
**Status:** TO FIX

---

### AUD-007 — `OverviewPage` `DEMO_STATS` is used as unconditional fallback (ignores `isDemoMode`)
**Severity:** HIGH
**File:** `src/pages/OverviewPage.tsx`
**Line:** 28
**Description:** `const displayStats = stats ?? DEMO_STATS;` — this always falls back to `DEMO_STATS` regardless of `isDemoMode()`. If the API returns null/undefined (network error in production), fake subscriber counts and revenue figures will be shown to admins. This violates the demo-mode discipline established in the enterprise sprint.
**Recommendation:** Change to `stats ?? (isDemoMode() ? DEMO_STATS : null)` and add a null-state render for production.
**Status:** TO FIX

---

### AUD-008 — `ProofWallPage` `displaySummary` falls back to `mockSummary` unconditionally
**Severity:** HIGH  
**File:** `src/pages/ProofWallPage.tsx`
**Line:** 46
**Description:** `const displaySummary = summary ?? mockSummary;` — comment says "safe static fallback" but mockSummary contains fabricated W/L records (`wins: 4, losses: 1`, etc.) that would display as real performance data if the API is down in production.
**Recommendation:** Same pattern — gate behind `isDemoMode()`, show empty/loading state otherwise.
**Status:** TO FIX

---

### AUD-009 — `SessionGuard` calls `logout()` inside render (side effect in render path)
**Severity:** MEDIUM
**File:** `src/components/guards/RouteGuards.tsx`
**Lines:** 57–60
**Description:** `logout()` is called synchronously during the render phase when a token is expired. React does not guarantee render is only called once in StrictMode. Calling a Zustand mutation during render is a side-effect anti-pattern. Should use `useEffect` or just navigate without calling logout (Supabase auto-revokes).
**Recommendation:** Replace `logout()` call inside render with a `useEffect` that triggers on token expiry detection.
**Status:** TO FIX

---

### AUD-010 — No `React` import at top of `RouteGuards.tsx` — relies on JSX transform
**Severity:** LOW
**File:** `src/components/guards/RouteGuards.tsx`
**Last line:** `import React from 'react';`
**Description:** Same pattern as App.tsx — React is imported at the bottom. Works with Vite's JSX transform but non-idiomatic.
**Recommendation:** Move to line 1 alongside the other imports.
**Status:** TO FIX (combined with AUD-005)

---

### AUD-011 — Supabase dual-token pattern: Supabase manages its own session + store duplicates the access token
**Severity:** MEDIUM
**File:** `src/store/index.ts`, `src/lib/supabase.ts`
**Description:** Supabase persists its session in localStorage under `neri_supabase_auth` and auto-refreshes it. The store also separately copies the access token to `neri_dashboard_token`. On token refresh, `neri_dashboard_token` will become stale while Supabase's internal token is fresh. API calls using the stale token will fail until a page reload.
**Recommendation:** In `api.ts` interceptor, read the Supabase session's live token instead of the stored key. Minimal change: replace `localStorage.getItem('neri_dashboard_token')` in `api.ts` with `(await supabase.auth.getSession()).data.session?.access_token`.
**Status:** TO FIX

---

### AUD-012 — `SuperAdminGuard` imported in `SecurityCenterPage.tsx` but the route already has `RoleGuard`
**Severity:** LOW
**File:** `src/pages/SecurityCenterPage.tsx`
**Description:** The `SecurityCenterPage` uses `<SuperAdminGuard>` as a wrapper inside the page body. But `App.tsx` already wraps the `/dashboard/security` route with `<RoleGuard permission="view:security">`. Since `view:security` is granted to `super_admin` and `admin`, the `SuperAdminGuard` inside the page would block `admin` role users who should be allowed in. This is a double-guard conflict.
**Recommendation:** Remove `<SuperAdminGuard>` wrapper from within the page body — rely on the route-level guard.
**Status:** TO FIX

---

### AUD-013 — `AuditLogPage` uses `<SuperAdminGuard>` internally but route guard is `view:audit`
**Severity:** MEDIUM
**File:** `src/pages/AuditLogPage.tsx`
**Description:** Same pattern as AUD-012. The page body wraps content in `<SuperAdminGuard>`. The route in `App.tsx` uses `<RoleGuard permission="view:audit">`. `view:audit` is only granted to `super_admin` so these are currently equivalent — but if `view:audit` is ever granted to another role, the `SuperAdminGuard` would silently block them.
**Recommendation:** Remove `<SuperAdminGuard>` from page body. Route-level guard is the correct enforcement point.
**Status:** TO FIX

---

### AUD-014 — CRITICAL: No `VITE_ENABLE_DEMO_MODE` in `.env.example` default is `false`, but `.env.local` shipped in repo template with no explicit value
**Severity:** CRITICAL
**File:** `.env.example`
**Description:** The `.env.example` does not include `VITE_ENABLE_DEMO_MODE` with an explicit `false` value. A developer copying the example would not have this variable set at all — which means `isDemoMode()` returns `false` correctly. However the production `.env.local` file that was committed during setup also doesn't contain it, which is correct. No actual leak exists. Nonetheless the example should be explicit to prevent future ambiguity.
**Recommendation:** Add `VITE_ENABLE_DEMO_MODE=false` explicitly to `.env.example` with a comment.
**Status:** TO FIX
