import { isDemoMode } from '@/lib/demo';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, Badge, Skeleton, EmptyState, SectionHeader } from '@/components/ui';
import { useArchive } from '@/hooks/useQueries';
import { cn, formatDate, formatUnits, getStatusClass, getStatusLabel, getSportEmoji, generateMockPicks } from '@/lib/utils';
import type { NeriCard } from '@/types';

// Mock archive data for demo
function generateMockCards(count = 14): NeriCard[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (i + 1));
    const picks = generateMockPicks().slice(0, Math.floor(Math.random() * 5) + 3);
    const wins = picks.filter((p) => p.status === 'win').length;
    const losses = picks.filter((p) => p.status === 'loss').length;
    return {
      id: `card-${i + 1}`,
      date: d.toISOString().split('T')[0],
      picks,
      totalPicks: picks.length,
      wins,
      losses,
      pushes: 0,
      totalUnits: wins * 0.91 - losses,
      published: true,
      createdAt: d.toISOString(),
      updatedAt: d.toISOString(),
    };
  });
}

export function ArchivePage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data: archiveRes, isLoading } = useArchive(page);

  const cards = archiveRes?.success && archiveRes.data ? archiveRes.data.items : (isDemoMode() ? generateMockCards() : []);
  const filtered = cards.filter((c) =>
    !search ||
    c.date.includes(search) ||
    c.picks.some((p) => p.matchup.toLowerCase().includes(search.toLowerCase()) || p.sport.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Historical Archive"
        subtitle="Complete record of all published NERI cards"
        actions={
          <div className="relative">
            <input
              type="text"
              placeholder="Search matchups, sports…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="neri-input w-56 pl-8 text-xs py-2"
            />
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--neri-mute)]"
              width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
        }
      />

      <div className="p-6 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No cards found"
            description={search ? 'Try a different search term.' : 'No archived cards yet.'}
          />
        ) : (
          filtered.map((card) => (
            <CardRow
              key={card.id}
              card={card}
              expanded={expanded === card.id}
              onToggle={() => setExpanded(expanded === card.id ? null : card.id)}
            />
          ))
        )}

        {/* Pagination */}
        {!isLoading && filtered.length > 0 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-[var(--neri-mute)]">
              Showing {filtered.length} cards
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                ← Prev
              </Button>
              <span className="text-xs text-[var(--neri-mute)] tabular-nums">Page {page}</span>
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => p + 1)}>
                Next →
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CardRow({
  card,
  expanded,
  onToggle,
}: {
  card: NeriCard;
  expanded: boolean;
  onToggle: () => void;
}) {
  const winRate = card.totalPicks > 0 ? Math.round((card.wins / (card.wins + card.losses || 1)) * 100) : 0;
  const isPositive = card.totalUnits >= 0;

  return (
    <div className={cn('neri-card overflow-hidden transition-all duration-300', expanded && 'border-[rgba(0,210,198,0.25)]')}>
      {/* Header row */}
      <button
        className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors"
        onClick={onToggle}
      >
        {/* Date */}
        <div className="shrink-0 w-24">
          <div className="text-xs font-semibold text-[var(--neri-silver)]">{formatDate(card.date)}</div>
          <div className="text-[10px] text-[var(--neri-mute)] mt-0.5">{card.totalPicks} picks</div>
        </div>

        {/* Record */}
        <div className="shrink-0">
          <div className="text-sm font-['Space_Grotesk'] font-bold">
            <span className="text-[var(--neri-teal)]">{card.wins}</span>
            <span className="text-[var(--neri-mute)]">-</span>
            <span className="text-[var(--neri-orange)]">{card.losses}</span>
          </div>
          <div className="text-[10px] text-[var(--neri-mute)]">{winRate}% win rate</div>
        </div>

        {/* Units */}
        <div className="shrink-0">
          <div
            className="text-sm font-['Space_Grotesk'] font-bold tabular-nums"
            style={{ color: isPositive ? 'var(--neri-teal)' : 'var(--neri-orange)' }}
          >
            {formatUnits(card.totalUnits)}
          </div>
          <div className="text-[10px] text-[var(--neri-mute)]">net units</div>
        </div>

        {/* Sports preview */}
        <div className="flex items-center gap-1 flex-1 overflow-hidden">
          {[...new Set(card.picks.map((p) => p.sport))].slice(0, 5).map((sport) => (
            <span key={sport} className="text-sm" title={sport}>{getSportEmoji(sport)}</span>
          ))}
        </div>

        {/* Performance bar */}
        <div className="hidden md:flex items-center gap-2 w-32 shrink-0">
          <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${winRate}%`,
                background: winRate >= 60 ? 'var(--grad-teal)' : 'var(--grad-orange)',
              }}
            />
          </div>
        </div>

        {/* Expand chevron */}
        <div
          className={cn('shrink-0 text-[var(--neri-mute)] transition-transform duration-200', expanded && 'rotate-180')}
        >
          <ChevronIcon size={16} />
        </div>
      </button>

      {/* Expanded picks */}
      {expanded && (
        <div className="border-t border-[var(--glass-border)] overflow-x-auto">
          <table className="neri-table">
            <thead>
              <tr>
                <th>Sport</th>
                <th>Matchup</th>
                <th>Pick</th>
                <th>Odds</th>
                <th>Units</th>
                <th>Status</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {card.picks.map((pick) => (
                <tr key={pick.id}>
                  <td>
                    <span className="text-xs text-[var(--neri-mute)]">{getSportEmoji(pick.sport)} {pick.sport}</span>
                  </td>
                  <td><span className="text-xs text-[var(--neri-silver)]">{pick.matchup}</span></td>
                  <td><span className="text-xs font-medium text-[var(--neri-silver)]">{pick.pick}</span></td>
                  <td>
                    <span
                      className="text-xs font-mono tabular-nums"
                      style={{ color: pick.odds.startsWith('+') ? 'var(--neri-teal)' : 'var(--neri-silver)' }}
                    >
                      {pick.odds}
                    </span>
                  </td>
                  <td><span className="text-xs text-[var(--neri-silver)] tabular-nums">{pick.units}u</span></td>
                  <td>
                    <span className={cn('text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider', getStatusClass(pick.status))}>
                      {getStatusLabel(pick.status)}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-xs font-semibold tabular-nums"
                      style={{
                        color: pick.result !== undefined
                          ? pick.result > 0 ? 'var(--neri-teal)' : 'var(--neri-orange)'
                          : 'var(--neri-mute)',
                      }}
                    >
                      {pick.result !== undefined ? formatUnits(pick.result) : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
