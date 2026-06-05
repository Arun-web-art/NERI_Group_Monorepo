import { isDemoMode } from '@/lib/demo';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, Badge, Skeleton, EmptyState, SectionHeader } from '@/components/ui';
import { auditService } from '@/services/auditService';
import { useQuery } from '@tanstack/react-query';
import { track } from '@/lib/analytics';
import { cn, formatDateTime } from '@/lib/utils';
import type { AuditLogEntry, AuditAction } from '@/types';
import { useEffect } from 'react';

// Mock audit entries for demo / when API unavailable
function mockAuditEntries(): AuditLogEntry[] {
  const actions: { action: AuditAction; entity: string; severity: 'info' | 'warning' | 'critical' }[] = [
    { action: 'auth.login', entity: 'session', severity: 'info' },
    { action: 'card.published', entity: 'card', severity: 'info' },
    { action: 'pick.created', entity: 'pick', severity: 'info' },
    { action: 'pick.result_set', entity: 'pick', severity: 'info' },
    { action: 'waitlist.approved', entity: 'waitlist', severity: 'info' },
    { action: 'auth.login_failed', entity: 'session', severity: 'warning' },
    { action: 'auth.session_revoked', entity: 'session', severity: 'warning' },
    { action: 'settings.changed', entity: 'settings', severity: 'warning' },
    { action: 'pick.deleted', entity: 'pick', severity: 'warning' },
    { action: 'auth.mfa_enabled', entity: 'auth', severity: 'info' },
  ];
  return actions.map((a, i) => ({
    id: `audit-${i + 1}`,
    userId: `user-${(i % 2) + 1}`,
    userName: i % 2 === 0 ? 'Admin User' : 'Operations',
    userEmail: i % 2 === 0 ? 'admin@nerigroup.com' : 'ops@nerigroup.com',
    action: a.action,
    entity: a.entity,
    entityId: `${a.entity}-${Math.random().toString(36).slice(2, 8)}`,
    previousValue: a.action.includes('updated') ? { status: 'pending' } : undefined,
    newValue: a.action.includes('result') ? { status: 'win', units: 0.91 } : undefined,
    ipAddress: `192.168.1.${10 + i}`,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: new Date(Date.now() - i * 3600000 * 1.5).toISOString(),
    severity: a.severity,
  }));
}

const ACTION_LABELS: Partial<Record<AuditAction, string>> = {
  'auth.login': 'Signed In',
  'auth.logout': 'Signed Out',
  'auth.login_failed': 'Login Failed',
  'auth.password_reset': 'Password Reset',
  'auth.mfa_enabled': 'MFA Enabled',
  'auth.mfa_disabled': 'MFA Disabled',
  'auth.session_revoked': 'Session Revoked',
  'card.created': 'Card Created',
  'card.published': 'Card Published',
  'card.unpublished': 'Card Unpublished',
  'pick.created': 'Pick Created',
  'pick.updated': 'Pick Updated',
  'pick.deleted': 'Pick Deleted',
  'pick.result_set': 'Result Recorded',
  'subscriber.updated': 'Subscriber Updated',
  'waitlist.approved': 'Waitlist Approved',
  'waitlist.rejected': 'Waitlist Rejected',
  'contact.resolved': 'Inquiry Resolved',
  'settings.changed': 'Settings Changed',
  'user.role_changed': 'Role Changed',
};

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { track({ event: 'audit_log_viewed' }); }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['audit', page, severityFilter],
    queryFn: () => auditService.getAll({ page, limit: 20, severity: severityFilter === 'all' ? undefined : severityFilter }),
    staleTime: 30_000,
  });

  const entries = data?.success && data.data ? data.data.items : (isDemoMode() ? mockAuditEntries() : []);
  const filtered = entries.filter((e) =>
    !search ||
    e.userName.toLowerCase().includes(search.toLowerCase()) ||
    e.userEmail.toLowerCase().includes(search.toLowerCase()) ||
    e.action.includes(search.toLowerCase()) ||
    e.entity.includes(search.toLowerCase()),
  );

  return (
    <div className="animate-fade-in">
        <Topbar
          title="Audit Log"
          subtitle="Complete record of all sensitive operations"
          actions={
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl neri-glass text-[10px] text-[var(--neri-orange)] uppercase tracking-wider font-semibold">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              Super Admin Only
            </div>
          }
        />

        <div className="p-6 space-y-5">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search user, action, entity…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="neri-input w-56 pl-8 text-xs py-2"
              />
              <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--neri-mute)]"
                width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>

            <div className="flex items-center gap-1 p-1 neri-glass rounded-xl">
              {['all', 'info', 'warning', 'critical'].map((s) => (
                <button key={s} onClick={() => setSeverityFilter(s)}
                  className={cn(
                    'text-xs px-3 py-1.5 rounded-lg font-medium transition-all capitalize',
                    severityFilter === s ? 'bg-[var(--neri-teal)] text-[var(--neri-bg-0)]' : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)]',
                  )}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="neri-card overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : filtered.length === 0 ? (
              <EmptyState title="No audit entries" description="No events match your filter." />
            ) : (
              <div className="overflow-x-auto">
                <table className="neri-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>IP Address</th>
                      <th>Severity</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((entry) => (
                      <AuditRow key={entry.id} entry={entry} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--neri-mute)]">{filtered.length} entries shown</p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>← Prev</Button>
              <span className="text-xs text-[var(--neri-mute)] tabular-nums">Page {page}</span>
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => p + 1)}>Next →</Button>
            </div>
          </div>
        </div>
      </div>
  );
}

function AuditRow({ entry }: { entry: AuditLogEntry }) {
  const [expanded, setExpanded] = useState(false);
  const severityColors = {
    info: 'text-[var(--neri-mute)]',
    warning: 'text-[var(--neri-orange)]',
    critical: 'text-red-400',
  };

  return (
    <>
      <tr className={cn(entry.severity === 'warning' && 'bg-[rgba(240,100,35,0.02)]', entry.severity === 'critical' && 'bg-[rgba(220,50,50,0.04)]')}>
        <td>
          <span className="text-[10px] font-mono text-[var(--neri-mute)] tabular-nums whitespace-nowrap">
            {formatDateTime(entry.timestamp)}
          </span>
        </td>
        <td>
          <div className="text-xs font-medium text-[var(--neri-silver)]">{entry.userName}</div>
          <div className="text-[10px] text-[var(--neri-mute)]">{entry.userEmail}</div>
        </td>
        <td>
          <span className="text-xs font-mono text-[var(--neri-teal)]">
            {ACTION_LABELS[entry.action] ?? entry.action}
          </span>
        </td>
        <td>
          <div className="text-xs text-[var(--neri-silver)] capitalize">{entry.entity}</div>
          {entry.entityId && (
            <div className="text-[10px] text-[var(--neri-mute)] font-mono">{entry.entityId.slice(0, 12)}…</div>
          )}
        </td>
        <td>
          <span className="text-[10px] font-mono text-[var(--neri-mute)]">{entry.ipAddress}</span>
        </td>
        <td>
          <span className={cn('text-[10px] font-semibold uppercase tracking-wider', severityColors[entry.severity])}>
            {entry.severity}
          </span>
        </td>
        <td>
          {(entry.previousValue !== undefined || entry.newValue !== undefined) && (
            <button onClick={() => setExpanded(!expanded)}
              className="text-[10px] text-[var(--neri-teal)] hover:underline">
              {expanded ? 'Hide' : 'Show'} diff
            </button>
          )}
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={7} className="px-6 pb-4 bg-[var(--neri-bg-2)]">
            <div className="grid grid-cols-2 gap-4">
              {entry.previousValue !== undefined && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1">Previous</div>
                  <pre className="text-[10px] font-mono text-[var(--neri-orange)] bg-[rgba(240,100,35,0.06)] rounded-lg p-2 overflow-auto">
                    {JSON.stringify(entry.previousValue, null, 2)}
                  </pre>
                </div>
              )}
              {entry.newValue !== undefined && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1">New Value</div>
                  <pre className="text-[10px] font-mono text-[var(--neri-teal)] bg-[rgba(0,210,198,0.06)] rounded-lg p-2 overflow-auto">
                    {JSON.stringify(entry.newValue, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
