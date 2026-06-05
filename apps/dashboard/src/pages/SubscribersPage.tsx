import { isDemoMode } from '@/lib/demo';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, Badge, Skeleton, EmptyState, StatCard, ErrorBanner } from '@/components/ui';
import { useSubscribers } from '@/hooks/useQueries';
import { cn, formatDate, formatCurrency, truncate } from '@/lib/utils';
import type { Subscriber } from '@/types';

const STATUS_COLORS: Record<string, 'teal' | 'orange' | 'mute'> = {
  active: 'teal',
  cancelled: 'orange',
  past_due: 'orange',
  trialing: 'mute',
};

function mockSubscribers(): Subscriber[] {
  const names = ['Marcus Johnson', 'Elena Vasquez', 'David Park', 'Sarah Mitchell', 'Ryan O\'Brien', 'Priya Sharma', 'James Harrington', 'Luna Chen'];
  const statuses = ['active', 'active', 'active', 'cancelled', 'active', 'active', 'past_due', 'trialing'] as const;
  return Array.from({ length: 8 }, (_, i) => ({
    id: `sub-${i + 1}`,
    email: `${names[i].toLowerCase().replace(/[' ]/g, '.')}@example.com`,
    name: names[i],
    plan: 'weekly' as const,
    status: statuses[i],
    joinedAt: new Date(Date.now() - i * 7 * 86400000).toISOString(),
    renewsAt: new Date(Date.now() + (7 - i % 7) * 86400000).toISOString(),
    totalPaid: (i + 1) * 99,
  }));
}

export function SubscribersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { data: subRes, isLoading, error, refetch } = useSubscribers(page);

  const subs = subRes?.success && subRes.data ? subRes.data.items : (isDemoMode() ? mockSubscribers() : []);
  const filtered = subs.filter((s) => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    total: subs.length,
    active: subs.filter((s) => s.status === 'active').length,
    cancelled: subs.filter((s) => s.status === 'cancelled').length,
    revenue: subs.filter((s) => s.status === 'active').length * 99,
  };

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Subscribers"
        subtitle="Active NERI Premium members"
        actions={
          <Button variant="ghost" size="sm" onClick={() => refetch()} icon={<RefreshIcon size={13} />}>
            Refresh
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        {error && <ErrorBanner message="Failed to load subscribers." onRetry={refetch} />}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Subscribers" value={counts.total} accentColor="var(--neri-silver)" loading={isLoading} />
          <StatCard label="Active" value={counts.active} accentColor="var(--neri-teal)" loading={isLoading} />
          <StatCard label="Cancelled" value={counts.cancelled} accentColor="var(--neri-orange)" loading={isLoading} />
          <StatCard
            label="Weekly Revenue"
            value={formatCurrency(counts.revenue)}
            sub="$99/week per subscriber"
            accentColor="var(--neri-teal-soft)"
            loading={isLoading}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search subscriber…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="neri-input w-52 pl-8 text-xs py-2"
            />
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--neri-mute)]" size={13} />
          </div>
          <div className="flex items-center gap-1 p-1 neri-glass rounded-xl">
            {['all', 'active', 'cancelled', 'past_due'].map((s) => (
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
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="neri-card overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No subscribers found" description="No matching subscribers." />
          ) : (
            <div className="overflow-x-auto">
              <table className="neri-table">
                <thead>
                  <tr>
                    <th>Subscriber</th>
                    <th>Email</th>
                    <th>Plan</th>
                    <th>Joined</th>
                    <th>Renews</th>
                    <th>Total Paid</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((sub) => (
                    <tr key={sub.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-full shrink-0 grid place-items-center text-[10px] font-bold text-[var(--neri-bg-0)]"
                            style={{ background: 'var(--grad-teal)' }}
                          >
                            {sub.name[0]}
                          </div>
                          <span className="text-xs font-medium text-[var(--neri-silver)]">{sub.name}</span>
                        </div>
                      </td>
                      <td><span className="text-xs text-[var(--neri-mute)]">{truncate(sub.email, 30)}</span></td>
                      <td>
                        <span className="text-[10px] px-2.5 py-1 rounded-full neri-glass text-[var(--neri-teal)] font-semibold uppercase tracking-wider">
                          $99 / Week
                        </span>
                      </td>
                      <td><span className="text-xs text-[var(--neri-mute)]">{formatDate(sub.joinedAt)}</span></td>
                      <td>
                        <span className="text-xs text-[var(--neri-mute)]">
                          {sub.renewsAt ? formatDate(sub.renewsAt) : '—'}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs font-semibold tabular-nums text-[var(--neri-teal)]">
                          {formatCurrency(sub.totalPaid)}
                        </span>
                      </td>
                      <td>
                        <Badge variant={STATUS_COLORS[sub.status] ?? 'mute'} size="sm">
                          {sub.status.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--neri-mute)]">{filtered.length} of {counts.total} subscribers</p>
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
function RefreshIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" /></svg>;
}
