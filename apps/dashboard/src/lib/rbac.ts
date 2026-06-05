import type { AdminUser } from '@/types';

// ─── Role hierarchy ───────────────────────────────────────────────────────────
export type UserRole = 'super_admin' | 'admin' | 'analyst' | 'support' | 'editor';

// Maps role -> ordered rank (higher = more access)
const ROLE_RANK: Record<UserRole, number> = {
  super_admin: 100,
  admin: 80,
  analyst: 50,
  support: 30,
  editor: 30,
};

// ─── Permission definitions ───────────────────────────────────────────────────
export type Permission =
  | 'view:overview'
  | 'view:card'
  | 'manage:picks'
  | 'publish:card'
  | 'view:proof'
  | 'view:archive'
  | 'view:subscribers'
  | 'manage:subscribers'
  | 'view:waitlist'
  | 'manage:waitlist'
  | 'view:contacts'
  | 'manage:contacts'
  | 'view:audit'
  | 'manage:settings'
  | 'manage:users'
  | 'view:security';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'view:overview', 'view:card', 'manage:picks', 'publish:card',
    'view:proof', 'view:archive',
    'view:subscribers', 'manage:subscribers',
    'view:waitlist', 'manage:waitlist',
    'view:contacts', 'manage:contacts',
    'view:audit', 'manage:settings', 'manage:users', 'view:security',
  ],
  admin: [
    'view:overview', 'view:card', 'manage:picks', 'publish:card',
    'view:proof', 'view:archive',
    'view:subscribers', 'manage:subscribers',
    'view:waitlist', 'manage:waitlist',
    'view:contacts',
    'manage:settings', 'view:security',
  ],
  analyst: [
    'view:overview', 'view:card', 'manage:picks',
    'view:proof', 'view:archive',
    'view:subscribers',
  ],
  support: [
    'view:overview',
    'view:waitlist', 'manage:waitlist',
    'view:contacts', 'manage:contacts',
  ],
  editor: [
    'view:overview', 'view:card', 'manage:picks',
    'view:proof', 'view:archive',
  ],
};

// ─── Permission checker ───────────────────────────────────────────────────────
export function hasPermission(user: AdminUser | null, permission: Permission): boolean {
  if (!user) return false;
  const role = normalizeRole(user.role);
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasMinimumRole(user: AdminUser | null, minRole: UserRole): boolean {
  if (!user) return false;
  const userRank = ROLE_RANK[normalizeRole(user.role)] ?? 0;
  const minRank = ROLE_RANK[minRole] ?? 0;
  return userRank >= minRank;
}

function normalizeRole(role: string): UserRole {
  if (role in ROLE_RANK) return role as UserRole;
  return 'support'; // safe default
}

// ─── Route permission map ─────────────────────────────────────────────────────
export const ROUTE_PERMISSIONS: Record<string, Permission> = {
  '/dashboard': 'view:overview',
  '/dashboard/card': 'view:card',
  '/dashboard/proof': 'view:proof',
  '/dashboard/archive': 'view:archive',
  '/dashboard/subscribers': 'view:subscribers',
  '/dashboard/waitlist': 'view:waitlist',
  '/dashboard/contacts': 'view:contacts',
  '/dashboard/settings': 'manage:settings',
  '/dashboard/audit': 'view:audit',
  '/dashboard/security': 'view:security',
};

// ─── React hook ───────────────────────────────────────────────────────────────
import { useAuthStore } from '@/store';

export function usePermission(permission: Permission): boolean {
  const user = useAuthStore((s) => s.user);
  return hasPermission(user, permission);
}

export function useRole(): UserRole {
  const user = useAuthStore((s) => s.user);
  return normalizeRole(user?.role ?? 'support');
}
