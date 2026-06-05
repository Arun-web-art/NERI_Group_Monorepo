import { Link } from 'react-router-dom';
import { isDemoMode } from '@/lib/demo';
import { Topbar } from '@/components/layout/Topbar';
import { StatCard, SectionHeader, Badge, Button, Skeleton, CardSkeleton } from '@/components/ui';
import { CumulativeUnitsChart } from '@/components/charts/PerformanceCharts';
import { useDashboardStats, useTodayCard, useProofHistory } from '@/hooks/useQueries';
import { useAuthStore } from '@/store';
import {
  cn, formatCurrency, formatUnits, getStatusClass, getStatusLabel,
  getSportEmoji, generateMockPicks, generateMockProofData,
} from '@/lib/utils';

export function OverviewPage() {
  const { user } = useAuthStore();
  const { data: statsRes, isLoading: statsLoading } = useDashboardStats();
  const { data: cardRes, isLoading: cardLoading } = useTodayCard();
  const { data: historyRes } = useProofHistory('month');

  const stats = statsRes?.success ? statsRes.data : null;
  const todayPicks = cardRes?.success && cardRes.data ? cardRes.data.picks : (isDemoMode() ? generateMockPicks().slice(0, 5) : []);
  const chartData = historyRes?.success && historyRes.data ? historyRes.data : (isDemoMode() ? generateMockProofData(30) : []);

  // Mock stats for demo
  const DEMO_STATS = {
    totalSubscribers: 247, activeSubscribers: 219, weeklyRevenue: 21681, totalEarlyAccess: 1842,
    todayRecord: '4-1', weekRecord: '18-9', monthRecord: '64-41', totalUnits: 186.4, roi: 11.3,
  };
  const displayStats = stats ?? (isDemoMode() ? DEMO_STATS : null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Overview"
        subtitle="NERI Intelligence Operating System"
        actions={
          <Link to="/dashboard/card">
            <Button variant="primary" size="sm" icon={<CardIcon size={13} />}>
              Manage Today's Card
            </Button>
          </Link>
        }
      />

      <div className="p-6 space-y-6">
        {/* Welcome */}
        <div className="neri-card p-5 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 100% 50%, rgba(0,210,198,0.08), transparent 60%)' }}
          />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--neri-mute)]">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <h2 className="mt-1 font-['Space_Grotesk'] text-xl font-semibold neri-text-gradient">
                {greeting}, {user?.name?.split(' ')[0] ?? 'Admin'}
              </h2>
              <p className="mt-1 text-xs text-[var(--neri-mute)]">
                Here's your intelligence platform overview
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-['Space_Grotesk'] font-bold text-[var(--neri-teal)]">{displayStats?.todayRecord ?? '—'}</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)]">Today</div>
              </div>
              <div className="w-px h-10 bg-white/5" />
              <div className="text-center">
                <div className="text-2xl font-['Space_Grotesk'] font-bold text-[var(--neri-teal-soft)]">{displayStats?.weekRecord ?? '—'}</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)]">This Week</div>
              </div>
              <div className="w-px h-10 bg-white/5" />
              <div className="text-center">
                <div className="text-2xl font-['Space_Grotesk'] font-bold text-[var(--neri-silver)]">{displayStats?.monthRecord ?? '—'}</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)]">This Month</div>
              </div>
            </div>
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Subscribers"
            value={displayStats?.activeSubscribers ?? '—'}
            sub={displayStats ? `${displayStats.totalSubscribers} total` : undefined}
            accentColor="var(--neri-teal)"
            trend={{ value: '+12 this week', positive: true }}
            loading={statsLoading}
            icon={<UsersIcon size={16} />}
          />
          <StatCard
            label="Weekly Revenue"
            value={displayStats ? formatCurrency(displayStats.weeklyRevenue) : '—'}
            sub="$99 × active subs"
            accentColor="var(--neri-teal-soft)"
            trend={{ value: '+8.3% vs last week', positive: true }}
            loading={statsLoading}
            icon={<DollarIcon size={16} />}
          />
          <StatCard
            label="All-Time Units"
            value={displayStats ? formatUnits(displayStats.totalUnits) : '—'}
            sub={displayStats ? `${displayStats.roi}% ROI` : undefined}
            accentColor="var(--neri-orange-soft)"
            loading={statsLoading}
            icon={<TrendIcon size={16} />}
          />
          <StatCard
            label="Early Access"
            value={displayStats?.totalEarlyAccess?.toLocaleString() ?? '—'}
            sub="waitlist signups"
            accentColor="var(--neri-silver)"
            loading={statsLoading}
            icon={<ListIcon size={16} />}
          />
        </div>

        {/* Main grid: Chart + Today's Picks */}
        <div className="grid lg:grid-cols-5 gap-4">
          {/* Rolling units chart */}
          <div className="lg:col-span-3 neri-card p-6">
            <SectionHeader
              title="30-Day Rolling Units"
              subtitle="Cumulative performance"
              action={
                <Link to="/dashboard/proof" className="text-xs text-[var(--neri-teal)] hover:underline">View full →</Link>
              }
            />
            <CumulativeUnitsChart data={chartData} height={220} />
          </div>

          {/* Quick stats */}
          <div className="lg:col-span-2 space-y-4">
            {/* Performance snapshot */}
            <div className="neri-card p-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-4">Performance Snapshot</div>
              {[
                { label: 'Today', record: displayStats?.todayRecord ?? '—', color: 'var(--neri-teal)' },
                { label: 'This Week', record: displayStats?.weekRecord ?? '—', color: 'var(--neri-teal-soft)' },
                { label: 'This Month', record: displayStats?.monthRecord ?? '—', color: 'var(--neri-orange-soft)' },
              ].map(({ label, record, color }) => (
                <div key={label} className="flex items-center justify-between py-2.5 border-b border-[var(--glass-border)] last:border-none">
                  <span className="text-xs text-[var(--neri-mute)]">{label}</span>
                  <span className="text-sm font-['Space_Grotesk'] font-bold tabular-nums" style={{ color }}>{record}</span>
                </div>
              ))}
            </div>

            {/* Quick actions */}
            <div className="neri-card p-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-4">Quick Actions</div>
              <div className="space-y-2">
                {[
                  { label: "Add Pick to Today's Card", to: '/dashboard/card', color: 'var(--neri-teal)' },
                  { label: 'Review Waitlist Signups', to: '/dashboard/waitlist', color: 'var(--neri-orange)' },
                  { label: 'View Proof Analytics', to: '/dashboard/proof', color: 'var(--neri-silver)' },
                  { label: 'Check Inquiries', to: '/dashboard/contacts', color: 'var(--neri-mute)' },
                ].map(({ label, to, color }) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <span className="text-xs text-[var(--neri-mute)] group-hover:text-[var(--neri-silver)] transition-colors">{label}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Today's picks preview */}
        <div className="neri-card overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--glass-border)] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">Today's Picks Preview</h3>
              <p className="mt-0.5 text-xs text-[var(--neri-mute)]">Latest intelligence card entries</p>
            </div>
            <Link to="/dashboard/card" className="text-xs text-[var(--neri-teal)] hover:underline">
              Manage all →
            </Link>
          </div>

          {cardLoading ? (
            <div className="p-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="neri-table">
                <thead>
                  <tr>
                    <th>Sport</th>
                    <th>Matchup</th>
                    <th>Pick</th>
                    <th>Odds</th>
                    <th>Units</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todayPicks.slice(0, 5).map((pick) => (
                    <tr key={pick.id}>
                      <td>
                        <span className="text-sm">{getSportEmoji(pick.sport)}</span>
                        <span className="text-[10px] text-[var(--neri-mute)] ml-1.5 uppercase tracking-wider">{pick.sport}</span>
                      </td>
                      <td><span className="text-xs text-[var(--neri-silver)]">{pick.matchup}</span></td>
                      <td><span className="text-xs font-medium text-[var(--neri-silver)]">{pick.pick}</span></td>
                      <td>
                        <span
                          className="text-xs font-mono font-semibold tabular-nums"
                          style={{ color: pick.odds.startsWith('+') ? 'var(--neri-teal)' : 'var(--neri-silver)' }}
                        >
                          {pick.odds}
                        </span>
                      </td>
                      <td><span className="text-xs tabular-nums text-[var(--neri-silver)]">{pick.units}u</span></td>
                      <td>
                        <span className={cn('text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider', getStatusClass(pick.status))}>
                          {getStatusLabel(pick.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CardIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
}
function UsersIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>;
}
function DollarIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>;
}
function TrendIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>;
}
function ListIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>;
}
