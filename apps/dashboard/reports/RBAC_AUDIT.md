# NERI Dashboard — RBAC Audit Report

## Role Definitions

| Role | Rank | Description |
|---|---|---|
| `super_admin` | 100 | Full access — all routes, audit log, user management |
| `admin` | 80 | Operational access — cards, subscribers, settings |
| `analyst` | 50 | Read/write picks and proof data |
| `support` | 30 | Waitlist and contact management only |
| `editor` | 30 | Card and proof data, no subscriber/subscriber data |

## Route Permission Matrix

| Route | Required Permission | super_admin | admin | analyst | support | editor | Enforcement Method |
|---|---|---|---|---|---|---|---|
| `/dashboard` | `view:overview` | ✅ | ✅ | ✅ | ✅ | ✅ | `RoleGuard` in `App.tsx` |
| `/dashboard/card` | `view:card` | ✅ | ✅ | ✅ | ❌ | ✅ | `RoleGuard` in `App.tsx` |
| `/dashboard/proof` | `view:proof` | ✅ | ✅ | ✅ | ❌ | ✅ | `RoleGuard` in `App.tsx` |
| `/dashboard/archive` | `view:archive` | ✅ | ✅ | ✅ | ❌ | ✅ | `RoleGuard` in `App.tsx` |
| `/dashboard/subscribers` | `view:subscribers` | ✅ | ✅ | ✅ | ❌ | ❌ | `RoleGuard` in `App.tsx` |
| `/dashboard/waitlist` | `view:waitlist` | ✅ | ✅ | ❌ | ✅ | ❌ | `RoleGuard` in `App.tsx` |
| `/dashboard/contacts` | `view:contacts` | ✅ | ✅ | ❌ | ✅ | ❌ | `RoleGuard` in `App.tsx` |
| `/dashboard/security` | `view:security` | ✅ | ✅ | ❌ | ❌ | ❌ | `RoleGuard` in `App.tsx` |
| `/dashboard/audit` | `view:audit` | ✅ | ❌ | ❌ | ❌ | ❌ | `RoleGuard` in `App.tsx` |
| `/dashboard/settings` | `manage:settings` | ✅ | ✅ | ❌ | ❌ | ❌ | `RoleGuard` in `App.tsx` |

## Gaps Identified

### GAP-1: Frontend-only enforcement (KNOWN LIMITATION)
All RBAC enforcement is client-side only. The backend (`neri-backend`) must independently verify the user's role on every API request using the JWT claims. This is expected architecture — frontend RBAC is UX layer, backend RBAC is security layer.

**Action required:** Ensure `neri-backend` reads `role` from `app_metadata` in the Supabase JWT and enforces permissions on every `/api/admin/*` route.

### GAP-2: Role assignment is manual (OPERATIONAL RISK)
Admin user roles must be set by manually updating `app_metadata.role` in the Supabase dashboard or via the service role client. There is currently no UI for role management in the dashboard.

**Recommendation:** Add a User Management page (permission: `manage:users`, `super_admin` only) in a future sprint.

### GAP-3: `normalizeRole` defaults unknown roles to `support`
If a user has an unrecognized role string (e.g. typo in Supabase), they fall through to `support` permissions. This is a safe default — they get the least access — but it may cause confusion.

**Action:** Acceptable. Document this behaviour.

## Issues Fixed This Sprint

### AUD-012 (FIXED): Double guard conflict — SuperAdminGuard inside SecurityCenterPage
`<SuperAdminGuard>` was wrapping page content inside `SecurityCenterPage`. The route guard (`view:security`) already grants both `super_admin` and `admin`. The inner guard was blocking `admin` users from a page they should access.
**Fix:** Removed `SuperAdminGuard` from SecurityCenterPage. Enforcement via route-level RoleGuard only.

### AUD-013 (FIXED): Double guard conflict — SuperAdminGuard inside AuditLogPage  
Same pattern. `view:audit` is only granted to `super_admin` so the result was equivalent, but the inner guard was architecturally wrong and would cause issues if permissions are ever adjusted.
**Fix:** Removed `SuperAdminGuard` from AuditLogPage body. Enforcement via route-level RoleGuard only.
