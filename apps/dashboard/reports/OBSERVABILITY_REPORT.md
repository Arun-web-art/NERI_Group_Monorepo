# NERI Dashboard — Observability Report

## Sentry

### Initialization
- **File:** `src/lib/sentry.ts` + called in `src/main.tsx` before `ReactDOM.createRoot()`
- **Enabled:** Only when `VITE_SENTRY_DSN` is set AND `MODE !== 'development'`
- **Release tracking:** `neri-dashboard@${VITE_APP_VERSION}`
- **Environment:** `VITE_SENTRY_ENVIRONMENT` (defaults to `production`)
- **Sample rate:** `tracesSampleRate: 0.2` (20% of transactions)
- **Status:** ✅ Correctly initialized

### Error Capture Coverage
| Surface | Coverage |
|---|---|
| React component crashes | ✅ `ErrorBoundary` on every route + top-level App |
| API failures | Manual — `captureError()` called on service failures |
| Auth failures | Logged to audit but not to Sentry by default |
| Unhandled promise rejections | ✅ Sentry captures globally |
| `console.error` | Not captured (intentional — too noisy in admin tools) |

### Missing
- Auth failure events not sent to Sentry — consider adding for security monitoring
- API timeout events not captured — `captureError` should be called in axios response interceptor

## PostHog

### Initialization
- **File:** `src/lib/analytics.ts` + called in `src/main.tsx`
- **Auto-capture:** Disabled (`autocapture: false`) — manual events only
- **Development:** PostHog is opted-out in development (`ph.opt_out_capturing()`)
- **Status:** ✅ Correctly initialized

### Event Coverage (16 typed events)
| Event | Trigger | Status |
|---|---|---|
| `dashboard_login` | Successful login (all methods) | ✅ |
| `dashboard_logout` | Defined in catalog | ⚠️ Not called on logout |
| `pick_created` | After successful pick creation | ✅ |
| `pick_status_updated` | In catalog | ⚠️ Not wired up |
| `card_published` | After publish button | ✅ |
| `waitlist_approved` | After approve action | ✅ |
| `waitlist_rejected` | After reject action | ✅ |
| `waitlist_exported` | In catalog | ⚠️ Not wired up |
| `proof_wall_viewed` | In catalog | ⚠️ Not wired up |
| `archive_searched` | In catalog | ⚠️ Not wired up |
| `subscriber_viewed` | In catalog | ⚠️ Not wired up |
| `contact_replied` | In catalog | ⚠️ Not wired up |
| `settings_saved` | After save button | ✅ |
| `audit_log_viewed` | On page mount | ✅ |
| `security_center_viewed` | On page mount | ✅ |
| `session_revoked` | After revocation | ✅ |
| `mfa_enabled` | After MFA enrollment | ✅ |
| `mfa_disabled` | After MFA unenrollment | ✅ |

**7 events defined but not wired.** These are non-critical — they were defined speculatively for future use. No action required before launch.

### User Identification
- `identifyUser()` called on login ✅
- `resetAnalytics()` called on logout ✅
