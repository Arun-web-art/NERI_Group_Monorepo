# NERI Dashboard — Security Report

## localStorage Usage

| Key | Stored By | Contains | Risk |
|---|---|---|---|
| `neri_dashboard_token` | `store/index.ts` | Supabase JWT access token | Medium — XSS could read it |
| `neri_supabase_auth` | Supabase client SDK | Full session including refresh token | Medium — same XSS risk |
| `neri-auth` | Zustand persist | `{ isAuthenticated, user, token, sessionId }` | Medium — mirrors above |
| `posthog:*` | PostHog SDK | Analytics state | Low |

### Assessment: localStorage vs Cookies
Supabase's client SDK defaults to `localStorage` persistence. This is the same pattern used by Supabase across all their documentation and official Next.js auth helpers. The alternative (httpOnly cookies) requires a server-side session proxy.

**Current risk level:** Acceptable for an admin-only dashboard. XSS is mitigated by:
1. Vite's React JSX compilation escapes all JSX expressions by default
2. No `dangerouslySetInnerHTML` usage found in the codebase
3. No user-generated content is rendered without escaping
4. Supabase access tokens expire in 1 hour (default)

**Recommendation for Phase 3:** Implement Supabase SSR auth with httpOnly cookies when moving to a server-rendered framework.

## Session Security

| Feature | Status |
|---|---|
| Token auto-refresh | ✅ Supabase `autoRefreshToken: true` |
| Live token in API calls | ✅ Fixed (AUD-011) — interceptor reads from Supabase session |
| JWT expiry detection | ✅ SessionGuard useEffect (AUD-009 fix) |
| Logout clears all state | ✅ `logout()` removes token + resets Zustand + calls PostHog reset |
| Logout all devices | ✅ `supabase.auth.signOut({ scope: 'global' })` |

## Token Key Consistency

**Before (AUD-004):** Bare string `'neri_dashboard_token'` repeated in 9 locations across 4 files.
**After:** Single `TOKEN_KEY` constant in `lib/constants.ts`, imported everywhere. ✅

## Route Exposure

- All `/dashboard/*` routes protected by `ProtectedRoute` + `SessionGuard` + `RoleGuard`
- Login page (`/login`) is public ✅
- No other public routes exist
- `*` wildcard redirects to `/dashboard` (which triggers auth check) ✅

## XSS Risk Assessment

- No `dangerouslySetInnerHTML` found: ✅
- No `eval()` found: ✅
- No `innerHTML` assignment found: ✅
- External scripts: Only Google Fonts in `index.html` — low risk ✅
- No user content rendered raw: All data from API displayed in JSX (auto-escaped) ✅

## Permission Bypass Opportunities

- **Frontend-only RBAC:** Acknowledged. Backend must enforce. See RBAC_AUDIT.md.
- **Zustand persist + page refresh:** On page refresh, Zustand rehydrates from localStorage. If the user's role was changed server-side, the stale role persists until next login. Mitigated by: `SessionGuard` checks token expiry; for role changes, admin should revoke session.
- **Demo mode leak:** Fixed (AUD-007, AUD-008). All mock data gated behind `isDemoMode()`.

## Outstanding Risks

| Risk | Severity | Mitigation |
|---|---|---|
| Token in localStorage | Medium | Acceptable; mitigate XSS at application layer |
| Stale role on token refresh | Low | Role changes require session revocation |
| No CSP headers | Medium | Must be set at Cloudflare/hosting layer |
| Password reset page missing | High | Implement before launch |
| No Turnstile on login form | Medium | Add `VITE_TURNSTILE_SITE_KEY` + widget |
