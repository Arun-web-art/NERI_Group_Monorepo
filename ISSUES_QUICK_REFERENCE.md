# 🎯 QUICK REFERENCE: What's NOT Working

## Current Status
- ✅ Dashboard: Working (Port 3001)
- ⚠️ API: Running but no DB (Port 4000)
- ❌ Web App: **HTTP 404 - BROKEN** (Port 3000)

---

## Issue #1: Web App Returns 404 ❌ CRITICAL

**What:** The web application on port 3000 returns HTTP 404 instead of 200

**Root Files (Verified to Exist):**
```
✅ apps/web/src/app/page.tsx          - Homepage exists
✅ apps/web/src/app/layout.tsx        - Layout configured
✅ apps/web/middleware.ts             - Only protects /subscriber
✅ apps/web/src/components/layout/page-shell.tsx
```

**Probable Cause:** One of these components is missing or broken:
```
? apps/web/src/features/cards/card-table.tsx
? apps/web/src/features/proof/proof-dashboard.tsx
? apps/web/src/features/pricing/pricing-card.tsx
? apps/web/src/features/leads/lead-form.tsx
? apps/web/src/app/providers.tsx
```

**Test It:**
```bash
# The page.tsx imports these:
import { TodayCardPanel } from "@/features/cards/card-table";
import { ProofDashboard } from "@/features/proof/proof-dashboard";
import { PricingCard } from "@/features/pricing/pricing-card";
import { LeadForm } from "@/features/leads/lead-form";

# Verify they exist:
ls -la apps/web/src/features/
```

**How to Debug:**
1. Check dev server logs when accessing http://127.0.0.1:3000
2. Look for error messages about missing imports
3. Try importing one component at a time
4. Create a test page at `/test` with minimal content

---

## Issue #2: API Database Unavailable 🟠 EXPECTED

**What:** API returns 503 because PostgreSQL is not running locally

**Error Message:**
```
Can't reach database server at `localhost:5432`
```

**Why:** It's expected - we didn't set up a local database

**To Fix:** (Optional, not required for smoke tests)
```bash
brew install postgresql
brew services start postgresql
createdb neri_dev
pnpm --filter @neri/api db:migrate
```

**Note:** 503 status is acceptable for e2e tests (means server is reachable)

---

## Issue #3: Port Conflicts ✅ FIXED

**What:** Initial startup had ports already in use

**Status:** Already resolved - ports cleared, servers restarted

---

## Issue #4: External Services Missing 🟡 EXPECTED

**What:** Using test/placeholder credentials

**Missing:**
- Supabase credentials (real project)
- Resend API key (real account)
- Turnstile keys (real account)
- Upstash Redis (real account)

**Impact:** Auth, email, and rate limiting won't work  
**Status:** Expected for local development

---

## Summary Table

| Issue | Component | Status | Severity | Required Fix |
|-------|-----------|--------|----------|--------------|
| 404 Error | Web App | ❌ BROKEN | 🔴 CRITICAL | YES - blocking users |
| No DB | API | ⚠️ EXPECTED | 🟠 HIGH | OPTIONAL - smoke test ok |
| Credentials | External | ⚠️ EXPECTED | 🟡 MEDIUM | OPTIONAL - for features |

---

## Key Files Mentioned in This Report

1. `E2E_TEST_REPORT.md` - Detailed e2e test analysis
2. `ISSUES_HIGHLIGHTED.md` - In-depth issue breakdown  
3. `STARTUP_SUMMARY.md` - Project startup overview
4. `.env.local` - Root environment config
5. `apps/web/.env.local` - Web app environment
6. `apps/api/.env.local` - API environment
7. `apps/dashboard/.env.local` - Dashboard environment

---

## Test Command Recap

```bash
# Install dependencies
pnpm install

# Start all dev servers (Terminal 1)
pnpm dev

# Run e2e tests (Terminal 2)
pnpm test:e2e

# Expected Results:
# - API health: 503 ✅ (expected, db error)
# - Web app: 200 ❌ (currently 404)
# - Dashboard: 200 ✅
```

---

## What to Do Now

### Immediate (Fix Breaking Issue)
1. ❌ Investigate why Web App returns 404
   - Check if component files exist
   - Look for render errors in dev console
   - Verify imports are correct

### Soon (Optional Improvements)
2. ⚠️ Set up local PostgreSQL (optional, for real testing)
3. 🟡 Get real API credentials (optional, for features)

---

**Status:** Project is MOSTLY working. Web app needs routing fix.
