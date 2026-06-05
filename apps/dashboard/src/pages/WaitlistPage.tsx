import { isDemoMode } from '@/lib/demo';
import { auditLog } from '@/services/auditService';
import { track } from '@/lib/analytics';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, Badge, Skeleton, EmptyState, SectionHeader, ErrorBanner } from '@/components/ui';
import { useWaitlist, useUpdateWaitlistStatus } from '@/hooks/useQueries';
import { waitlistService } from '@/services/api';
import { cn, formatDate, getSportEmoji, truncate } from '@/lib/utils';
import type { EarlyAccessUser } from '@/types';

const STATUS_COLORS: Record<string, 'teal' | 'orange' | 'mute'> = {
  pending: 'mute',
  approved: 'teal',
  rejected: 'orange',
};

// Demo data matching the actual backend schema
function mockWaitlist(): EarlyAccessUser[] {
  const sports = ['NBA', 'NFL', 'MLB', 'All of the above', 'NCAA Football', 'NCAA Basketball'];
  const names = ['Alex Rivera', 'Jordan Kim', 'Sam Torres', 'Casey Morgan', 'Riley Chen', 'Taylor Scott', 'Drew Patel', 'Quinn Lee'];
  const statuses = ['pending', 'pending', 'pending', 'approved', 'pending', 'rejected', 'approved', 'pending'] as const;

  return Array.from({ length: 8 }, (_, i) => ({
    id: `user-${i + 1}`,
    name: names[i],
    email: `${names[i].toLowerCase().replace(' ', '.')}@example.com`,
    sport: sports[i % sports.length],
    phone: i % 3 === 0 ? '+1 555-0100' : undefined,
    source: ['website', 'referral', 'twitter', 'instagram'][i % 4],
    waitlistRank: i + 1,
    referralCode: `NERI${Math.random().toString(36).toUpperCase().slice(2, 8)}`,
    status: statuses[i],
    welcomeEmailSent: i % 2 === 0,
    createdAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  }));
}

export function WaitlistPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { data: waitlistRes, isLoading, error, refetch } = useWaitlist(page);
  const updateStatus = useUpdateWaitlistStatus();

  const users = waitlistRes?.success && waitlistRes.data ? waitlistRes.data.items : (isDemoMode() ? mockWaitlist() : []);
  const filtered = users.filter((u) => {
    const matchesSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: users.length,
    pending: users.filter((u) => u.status === 'pending').length,
    approved: users.filter((u) => u.status === 'approved').length,
    rejected: users.filter((u) => u.status === 'rejected').length,
  };

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Waitlist"
        subtitle={`${counts.total} early access registrations`}
        actions={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => waitlistService.exportCSV()}
            icon={<DownloadIcon size={13} />}
          >
            Export CSV
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {error && <ErrorBanner message="Failed to load waitlist." onRetry={refetch} />}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: counts.total, color: 'var(--neri-silver)' },
            { label: 'Pending', value: counts.pending, color: 'var(--neri-mute)' },
            { label: 'Approved', value: counts.approved, color: 'var(--neri-teal)' },
            { label: 'Rejected', value: counts.rejected, color: 'var(--neri-orange)' },
          ].map((s) => (
            <div key={s.label} className="neri-card p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-2">{s.label}</div>
              <div className="text-2xl font-['Space_Grotesk'] font-bold tabular-nums" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="neri-input w-56 pl-8 text-xs py-2"
            />
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--neri-mute)]" size={13} />
          </div>

          <div className="flex items-center gap-1 p-1 neri-glass rounded-xl">
            {['all', 'pending', 'approved', 'rejected'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-lg font-medium transition-all capitalize',
                  statusFilter === s
                    ? 'bg-[var(--neri-teal)] text-[var(--neri-bg-0)]'
                    : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)]',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="neri-card overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No users found" description="Try adjusting your search or filter." />
          ) : (
            <div className="overflow-x-auto">
              <table className="neri-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Sport</th>
                    <th>Source</th>
                    <th>Joined</th>
                    <th>Email Sent</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <span className="text-xs font-mono font-semibold text-[var(--neri-teal)] tabular-nums">
                          #{user.waitlistRank}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-full shrink-0 grid place-items-center text-[10px] font-bold text-[var(--neri-bg-0)]"
                            style={{ background: 'var(--grad-teal)' }}
                          >
                            {user.name[0]}
                          </div>
                          <span className="text-xs font-medium text-[var(--neri-silver)]">{user.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="text-xs text-[var(--neri-mute)]">{truncate(user.email, 28)}</span>
                      </td>
                      <td>
                        <span className="text-xs text-[var(--neri-mute)]">
                          {getSportEmoji(user.sport)} {user.sport}
                        </span>
                      </td>
                      <td>
                        <span className="text-[10px] px-2 py-0.5 rounded-full neri-glass text-[var(--neri-mute)] capitalize">
                          {user.source ?? 'website'}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs text-[var(--neri-mute)]">{formatDate(user.createdAt)}</span>
                      </td>
                      <td>
                        <span className={cn('text-[10px]', user.welcomeEmailSent ? 'text-[var(--neri-teal)]' : 'text-[var(--neri-mute)]')}>
                          {user.welcomeEmailSent ? '✓ Sent' : '—'}
                        </span>
                      </td>
                      <td>
                        <Badge variant={STATUS_COLORS[user.status] ?? 'mute'} size="sm">
                          {user.status}
                        </Badge>
                      </td>
                      <td>
                        {user.status === 'pending' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              className="text-[10px] px-2.5 py-1 rounded-full bg-[rgba(0,210,198,0.12)] text-[var(--neri-teal)] border border-[rgba(0,210,198,0.25)] hover:bg-[rgba(0,210,198,0.2)] transition-colors font-medium"
                              onClick={() => { updateStatus.mutate({ id: user.id, status: 'approved' }); auditLog.waitlistApproved(user.id); track({ event: 'waitlist_approved' }); }}
                            >
                              Approve
                            </button>
                            <button
                              className="text-[10px] px-2.5 py-1 rounded-full bg-[rgba(240,100,35,0.12)] text-[var(--neri-orange)] border border-[rgba(240,100,35,0.25)] hover:bg-[rgba(240,100,35,0.2)] transition-colors font-medium"
                              onClick={() => { updateStatus.mutate({ id: user.id, status: 'rejected' }); auditLog.waitlistRejected(user.id); track({ event: 'waitlist_rejected' }); }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--neri-mute)]">
            {filtered.length} of {counts.total} users
          </p>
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

function SearchIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
}
function DownloadIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
}
