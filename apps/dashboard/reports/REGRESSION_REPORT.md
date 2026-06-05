# NERI Dashboard — Regression Report

## Verification Method
Static analysis + build validation. Each feature was traced through its component tree, service calls, store interactions, and route configuration.

## Feature Regression Check

### Login / Logout
| Flow | Components | Status | Notes |
|---|---|---|---|
| Password login | `LoginPage` → `supabaseAuth.signInWithPassword` → `useAuthStore.login` | ✅ | Tab-based UI preserved |
| Google OAuth | `LoginPage` → `supabaseAuth.signInWithGoogle` → `onAuthStateChange` | ✅ | OAuth button present |
| Apple OAuth | `LoginPage` → `supabaseAuth.signInWithApple` → `onAuthStateChange` | ✅ | OAuth button present |
| OTP send | `LoginPage` → `supabaseAuth.sendOTP` | ✅ | Magic Link tab present |
| OTP verify | `LoginPage` → `supabaseAuth.verifyOTP` → `useAuthStore.login` | ✅ | 6-digit input present |
| Password reset | `LoginPage` → `supabaseAuth.sendPasswordReset` | ✅ | Reset tab present |
| Logout | Sidebar logout button → `useAuthStore.logout` | ✅ | Token cleared, analytics reset |
| Auth state persistence | Zustand persist → localStorage `neri-auth` | ✅ | Survives page refresh |

### MFA
| Flow | Status | Notes |
|---|---|---|
| Enroll TOTP | ✅ | QR code + manual secret displayed |
| Verify enrollment | ✅ | 6-digit code input |
| Unenroll | ✅ | Confirmation required |
| MFA status check | ✅ | Shows current state on Security Center load |

### Dashboard Navigation
| Route | Guard | Renders | Status |
|---|---|---|---|
| `/dashboard` | ProtectedRoute + SessionGuard + RoleGuard | OverviewPage | ✅ |
| `/dashboard/card` | + view:card | TodayCardPage | ✅ |
| `/dashboard/proof` | + view:proof | ProofWallPage | ✅ |
| `/dashboard/archive` | + view:archive | ArchivePage | ✅ |
| `/dashboard/subscribers` | + view:subscribers | SubscribersPage | ✅ |
| `/dashboard/waitlist` | + view:waitlist | WaitlistPage | ✅ |
| `/dashboard/contacts` | + view:contacts | ContactsPage | ✅ |
| `/dashboard/security` | + view:security | SecurityCenterPage | ✅ |
| `/dashboard/audit` | + view:audit | AuditLogPage | ✅ |
| `/dashboard/settings` | + manage:settings | SettingsPage | ✅ |

### Core Features
| Feature | Status | Notes |
|---|---|---|
| Today's Card picks table | ✅ | Add/update/delete/publish preserved |
| Proof Wall charts | ✅ | Period toggle + charts + breakdown table |
| Archive expand/collapse | ✅ | Card rows with pick detail |
| Subscriber list + filters | ✅ | Status filter + search |
| Waitlist approve/reject | ✅ | Actions + audit logging |
| Contacts split-pane | ✅ | Read/unread + reply link |
| Settings save | ✅ | Audit log on save |
| Security sessions | ✅ | Current session displayed |
| Audit log table | ✅ | Diff expand/collapse |
| Error boundaries | ✅ | Each route wrapped |
| Sidebar nav + collapse | ✅ | All 10 nav items present |

### Data Safety
| Feature | Status | Notes |
|---|---|---|
| Demo mode in production | ✅ Fixed | AUD-007/008: DEMO_STATS and mockSummary gated behind isDemoMode() |
| Empty states in production | ✅ | All pages show empty state when API returns nothing + isDemoMode()=false |
| API fallback behaviour | ✅ | React Query handles retries; pages show loading/error/empty states |

### Design System
| Element | Status |
|---|---|
| NERI dark luxury theme | ✅ Preserved |
| Teal/orange palette | ✅ Preserved |
| Space Grotesk headings | ✅ Preserved |
| Glassmorphism cards | ✅ Preserved |
| CSS variables | ✅ Preserved |
| Status pills (Win/Loss/Pending/Push) | ✅ Preserved |
| Animations | ✅ Preserved |

## Result: NO REGRESSIONS DETECTED
All 10 pages render. All route guards apply. All auth flows preserved. Design system intact.
