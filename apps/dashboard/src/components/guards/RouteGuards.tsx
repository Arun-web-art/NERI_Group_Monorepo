import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { hasPermission, type Permission } from '@/lib/rbac';

// ─── ProtectedRoute — must be authenticated ───────────────────────────────────
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

// ─── RoleGuard — must have a specific permission ──────────────────────────────
interface RoleGuardProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RoleGuard({ permission, children, fallback }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);

  if (!hasPermission(user, permission)) {
    return fallback ? <>{fallback}</> : <UnauthorizedView />;
  }
  return <>{children}</>;
}

// ─── AdminGuard — requires at least admin role ────────────────────────────────
export function AdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard permission="manage:settings">
      {children}
    </RoleGuard>
  );
}

// ─── SuperAdminGuard ──────────────────────────────────────────────────────────
export function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (user?.role !== 'super_admin') {
    return <UnauthorizedView message="This area requires Super Admin access." />;
  }
  return <>{children}</>;
}

// ─── SessionGuard — verifies token hasn't expired ─────────────────────────────
export function SessionGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, token, logout } = useAuthStore();
  const [expired, setExpired] = React.useState(false);

  // AUD-009 FIX: detect expiry in an effect to avoid side-effects during render
  React.useEffect(() => {
    if (!token) return;
    try {
      const [, payload] = token.split('.');
      const decoded = JSON.parse(atob(payload));
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        logout();
        setExpired(true);
      }
    } catch {
      // Supabase JWTs: if parse fails, let server reject on next API call
    }
  }, [token, logout]);

  if (!isAuthenticated || !token || expired) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// ─── Unauthorized screen ──────────────────────────────────────────────────────
function UnauthorizedView({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center px-8">
      <div className="w-16 h-16 rounded-2xl neri-glass grid place-items-center mb-5 text-[var(--neri-orange)]">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0110 0v4" />
        </svg>
      </div>
      <h2 className="font-['Space_Grotesk'] text-lg font-semibold text-[var(--neri-silver)] mb-2">
        Access Restricted
      </h2>
      <p className="text-sm text-[var(--neri-mute)] max-w-xs">
        {message ?? "You don't have permission to view this page. Contact your administrator."}
      </p>
    </div>
  );
}
