import { normalizeApiBaseUrl } from '@neri/config';
import type { ApiResponse, AuditLogEntry, AuditAction, PaginatedResponse } from '@/types';
import { TOKEN_KEY } from '@/lib/constants';

const API_BASE = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL, 'http://localhost:4000');

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const auditService = {
  // ─── Log an action (called from other services) ────────────────────────────
  async log(entry: {
    action: AuditAction;
    entity: string;
    entityId?: string;
    previousValue?: unknown;
    newValue?: unknown;
    severity?: 'info' | 'warning' | 'critical';
  }): Promise<void> {
    try {
      await fetch(`${API_BASE}/api/admin/audit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          ...entry,
          severity: entry.severity ?? 'info',
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
        }),
      });
    } catch {
      // Audit logging failures are non-fatal — don't block user actions
      console.warn('[NERI Audit] Failed to log:', entry.action);
    }
  },

  // ─── Fetch paginated audit log (SUPER_ADMIN only) ─────────────────────────
  async getAll(params?: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: AuditAction;
    from?: string;
    to?: string;
    severity?: string;
  }): Promise<ApiResponse<PaginatedResponse<AuditLogEntry>>> {
    try {
      const qs = new URLSearchParams();
      if (params?.page) qs.set('page', String(params.page));
      if (params?.limit) qs.set('limit', String(params.limit));
      if (params?.userId) qs.set('userId', params.userId);
      if (params?.action) qs.set('action', params.action);
      if (params?.from) qs.set('from', params.from);
      if (params?.to) qs.set('to', params.to);
      if (params?.severity) qs.set('severity', params.severity);

      const res = await fetch(`${API_BASE}/api/admin/audit?${qs}`, {
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error('Failed to fetch audit log');
      const data = await res.json();
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },
};

// ─── Convenience wrappers used throughout the dashboard ─────────────────────
export const auditLog = {
  login: () => auditService.log({ action: 'auth.login', entity: 'session', severity: 'info' }),
  loginFailed: (email: string) =>
    auditService.log({ action: 'auth.login_failed', entity: 'session', newValue: { email }, severity: 'warning' }),
  logout: () => auditService.log({ action: 'auth.logout', entity: 'session', severity: 'info' }),
  sessionRevoked: (sessionId: string) =>
    auditService.log({ action: 'auth.session_revoked', entity: 'session', entityId: sessionId, severity: 'warning' }),
  pickCreated: (pickId: string, value: unknown) =>
    auditService.log({ action: 'pick.created', entity: 'pick', entityId: pickId, newValue: value }),
  pickUpdated: (pickId: string, prev: unknown, next: unknown) =>
    auditService.log({ action: 'pick.updated', entity: 'pick', entityId: pickId, previousValue: prev, newValue: next }),
  pickDeleted: (pickId: string) =>
    auditService.log({ action: 'pick.deleted', entity: 'pick', entityId: pickId, severity: 'warning' }),
  pickResultSet: (pickId: string, result: unknown) =>
    auditService.log({ action: 'pick.result_set', entity: 'pick', entityId: pickId, newValue: result }),
  cardPublished: (cardId: string) =>
    auditService.log({ action: 'card.published', entity: 'card', entityId: cardId, severity: 'info' }),
  waitlistApproved: (userId: string) =>
    auditService.log({ action: 'waitlist.approved', entity: 'waitlist', entityId: userId }),
  waitlistRejected: (userId: string) =>
    auditService.log({ action: 'waitlist.rejected', entity: 'waitlist', entityId: userId }),
  settingsChanged: (changes: unknown) =>
    auditService.log({ action: 'settings.changed', entity: 'settings', newValue: changes, severity: 'warning' }),
  mfaEnabled: () =>
    auditService.log({ action: 'auth.mfa_enabled', entity: 'auth', severity: 'info' }),
  mfaDisabled: () =>
    auditService.log({ action: 'auth.mfa_disabled', entity: 'auth', severity: 'warning' }),
};
