import { isDemoMode } from '@/lib/demo';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { StatCard, SectionHeader, Badge, Skeleton, ErrorBanner } from '@/components/ui';
import { CumulativeUnitsChart, DailyWLChart, DailyUnitsChart } from '@/components/charts/PerformanceCharts';
import { useProofSummary, useProofHistory } from '@/hooks/useQueries';
import { cn, formatUnits, formatPercent, generateMockProofData } from '@/lib/utils';
import type { PerformancePeriod } from '@/types';

type Period = 'week' | 'month' | 'year' | 'all';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: '7D' },
  { key: 'month', label: '30D' },
  { key: 'year', label: '1Y' },
  { key: 'all', label: 'All' },
];

export function ProofWallPage() {
  const [period, setPeriod] = useState<Period>('month');
  const { data: summaryRes, isLoading: sumLoading, error: sumError, refetch } = useProofSummary();
  const { data: historyRes, isLoading: histLoading } = useProofHistory(period);

  // Fall back to mock data for demo
  const summary = summaryRes?.success ? summaryRes.data : null;
  const chartData = historyRes?.success ? historyRes.data : (isDemoMode() ? generateMockProofData(period === 'week' ? 7 : period === 'month' ? 30 : period === 'year' ? 90 : 180) : []);

  const periodData: Record<Period, PerformancePeriod | undefined> = {
    week: summary?.week,
    month: summary?.month,
    year: summary?.year,
    all: summary?.allTime,
  };
  const active = periodData[period];

  // Mock summary for demo
  const mockSummary = {
    today: { wins: 4, losses: 1, pushes: 0, units: 3.6, roi: 15.2, winRate: 80 },
    week: { wins: 18, losses: 9, pushes: 1, units: 21, roi: 12.4, winRate: 66.7 },
    month: { wins: 64, losses: 41, pushes: 3, units: 48.2, roi: 9.8, winRate: 60.9 },
    allTime: { wins: 312, losses: 190, pushes: 14, units: 186.4, roi: 11.3, winRate: 62.1 },
    currentStreak: { type: 'win' as const, count: 4 },
    roi: 11.3,
    totalBets: 516,
  };
  const displaySummary = summary ?? (isDemoMode() ? mockSummary : null);

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Proof Wall"
        subtitle="Performance analytics & transparency dashboard"
        actions={
          <div className="flex items-center gap-1 p-1 neri-glass rounded-xl">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200',
                  period === p.key
                    ? 'bg-[var(--neri-teal)] text-[var(--neri-bg-0)]'
                    : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)]',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {sumError && <ErrorBanner message="Failed to load proof data." onRetry={refetch} />}

        {/* Top metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today"
            value={`${displaySummary?.today.wins}-${displaySummary?.today.losses}`}
            sub={formatUnits(displaySummary?.today.units ?? 0)}
            accentColor="var(--neri-teal)"
            loading={sumLoading}
          />
          <StatCard
            label="This Week"
            value={`${displaySummary?.week.wins}-${displaySummary?.week.losses}`}
            sub={formatUnits(displaySummary?.week.units ?? 0)}
            accentColor="var(--neri-teal-soft)"
            loading={sumLoading}
          />
          <StatCard
            label="This Month"
            value={`${displaySummary?.month.wins}-${displaySummary?.month.losses}`}
            sub={formatUnits(displaySummary?.month.units ?? 0)}
            accentColor="var(--neri-orange-soft)"
            loading={sumLoading}
          />
          <StatCard
            label="All Time"
            value={formatUnits(displaySummary?.allTime.units ?? 0)}
            sub={`${displaySummary?.allTime.wins}-${displaySummary?.allTime.losses} record`}
            accentColor="var(--neri-silver)"
            loading={sumLoading}
          />
        </div>

        {/* Streak + ROI cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="neri-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-3">Current Streak</div>
            <div className="flex items-end gap-2">
              <span
                className="text-4xl font-['Space_Grotesk'] font-bold tabular-nums"
                style={{ color: displaySummary?.currentStreak.type === 'win' ? 'var(--neri-teal)' : 'var(--neri-orange)' }}
              >
                {displaySummary?.currentStreak.count}W
              </span>
            </div>
            <div className="mt-2 text-xs text-[var(--neri-mute)]">
              {displaySummary?.currentStreak.type === 'win' ? '🔥 On a hot streak' : '📉 Building back'}
            </div>
          </div>

          <div className="neri-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-3">All-Time ROI</div>
            <div className="text-4xl font-['Space_Grotesk'] font-bold tabular-nums text-[var(--neri-teal)]">
              {formatPercent(displaySummary?.roi ?? 0)}
            </div>
            <div className="mt-2 text-xs text-[var(--neri-mute)]">{displaySummary?.totalBets ?? 0} total bets tracked</div>
          </div>

          <div className="neri-card p-5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)] mb-3">Win Rate ({period})</div>
            <div className="text-4xl font-['Space_Grotesk'] font-bold tabular-nums text-[var(--neri-teal-soft)]">
              {(active ?? displaySummary?.month)?.winRate?.toFixed(1) ?? '—'}%
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(active ?? displaySummary?.month)?.winRate ?? 0}%`,
                  background: 'linear-gradient(90deg, var(--neri-teal), var(--neri-teal-soft))',
                }}
              />
            </div>
          </div>
        </div>

        {/* Cumulative chart */}
        <div className="neri-card p-6">
          <SectionHeader
            title="Cumulative Units"
            subtitle={`Rolling performance over the last ${period === 'week' ? '7 days' : period === 'month' ? '30 days' : period === 'year' ? 'year' : 'all time'}`}
          />
          {histLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <CumulativeUnitsChart data={chartData ?? []} height={280} />
          )}
        </div>

        {/* Daily split charts */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="neri-card p-6">
            <SectionHeader title="Daily Win / Loss" subtitle="Bars per day" />
            {histLoading ? <Skeleton className="h-44 w-full" /> : <DailyWLChart data={chartData ?? []} height={160} />}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--neri-mute)]">
                <span className="w-3 h-1.5 rounded bg-[rgba(0,210,198,0.7)] inline-block" /> Wins
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--neri-mute)]">
                <span className="w-3 h-1.5 rounded bg-[rgba(240,100,35,0.6)] inline-block" /> Losses
              </div>
            </div>
          </div>

          <div className="neri-card p-6">
            <SectionHeader title="Daily Units" subtitle="Net units per day" />
            {histLoading ? <Skeleton className="h-44 w-full" /> : <DailyUnitsChart data={chartData ?? []} height={160} />}
          </div>
        </div>

        {/* Performance breakdown table */}
        <div className="neri-card overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--glass-border)]">
            <SectionHeader title="Performance Breakdown" subtitle="By time period" />
          </div>
          <div className="overflow-x-auto">
            <table className="neri-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Record</th>
                  <th>Win Rate</th>
                  <th>Net Units</th>
                  <th>ROI</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { period: 'Today', data: displaySummary?.today },
                  { period: 'This Week', data: displaySummary?.week },
                  { period: 'This Month', data: displaySummary?.month },
                  { period: 'All Time', data: displaySummary?.allTime },
                ].filter((item): item is { period: string; data: NonNullable<typeof item.data> } => item.data != null).map(({ period: label, data }) => (
                  <tr key={label}>
                    <td className="text-xs font-medium text-[var(--neri-silver)]">{label}</td>
                    <td>
                      <span className="text-xs tabular-nums text-[var(--neri-silver)]">
                        {data.wins}-{data.losses}{data.pushes ? `-${data.pushes}` : ''}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${data.winRate}%`,
                              background: data.winRate >= 60 ? 'var(--grad-teal)' : 'var(--grad-orange)',
                            }}
                          />
                        </div>
                        <span className="text-xs tabular-nums" style={{ color: data.winRate >= 60 ? 'var(--neri-teal)' : 'var(--neri-orange)' }}>
                          {data.winRate.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className="text-xs font-semibold tabular-nums"
                        style={{ color: data.units >= 0 ? 'var(--neri-teal)' : 'var(--neri-orange)' }}
                      >
                        {formatUnits(data.units)}
                      </span>
                    </td>
                    <td>
                      <Badge variant={data.roi >= 0 ? 'teal' : 'orange'} size="sm">
                        {formatPercent(data.roi)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
