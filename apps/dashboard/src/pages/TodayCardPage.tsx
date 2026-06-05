import { isDemoMode } from '@/lib/demo';
import { auditLog } from '@/services/auditService';
import { track } from '@/lib/analytics';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import {
  Button, Badge, StatCard, Skeleton, EmptyState,
  SectionHeader, ErrorBanner, Spinner,
} from '@/components/ui';
import {
  useTodayCard, useCreatePick, useUpdatePickStatus, useDeletePick, usePublishCard,
} from '@/hooks/useQueries';
import {
  cn, formatDateTime, getStatusClass, getStatusLabel,
  getConfidenceColor, formatUnits, getSportEmoji, generateMockPicks,
} from '@/lib/utils';
import type { CreatePickForm, PickStatus, Pick, Sport } from '@/types';

const SPORTS: Sport[] = ['NBA', 'NFL', 'MLB', 'NHL', 'NCAA Football', 'NCAA Basketball', 'Soccer', 'MMA', 'Other'];
const STATUS_OPTIONS: PickStatus[] = ['pending', 'win', 'loss', 'push'];

export function TodayCardPage() {
  const { data: cardRes, isLoading, error, refetch } = useTodayCard();
  const createPick = useCreatePick();
  const updateStatus = useUpdatePickStatus();
  const deletePick = useDeletePick();
  const publishCard = usePublishCard();

  const [showAddPick, setShowAddPick] = useState(false);
  const [editingStatus, setEditingStatus] = useState<string | null>(null);

  // Use real data or fall back to mock for demo
  const todayCard = cardRes?.success ? cardRes.data : null;
  const picks = todayCard?.picks ?? (isDemoMode() ? generateMockPicks() : []);
  const cardId = todayCard?.id ?? null;

  const wins = picks.filter((p) => p.status === 'win').length;
  const losses = picks.filter((p) => p.status === 'loss').length;
  const pending = picks.filter((p) => p.status === 'pending').length;
  const totalUnits = picks.reduce((acc, p) => acc + (p.result ?? 0), 0);

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Today's NERI Card"
        subtitle={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              icon={<RefreshIcon size={13} />}
            >
              Refresh
            </Button>
            <Button
              variant="teal"
              size="sm"
              onClick={() => setShowAddPick(true)}
              icon={<PlusIcon size={13} />}
            >
              Add Pick
            </Button>
            {cardId && !todayCard?.published && (
              <Button
                variant="primary"
                size="sm"
                loading={publishCard.isPending}
                onClick={() => { publishCard.mutate(cardId); if (cardId) { auditLog.cardPublished(cardId); track({ event: 'card_published', props: { pickCount: picks.length } }); } }}
                icon={<SendIcon size={13} />}
              >
                Publish
              </Button>
            )}
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Status strip */}
        {cardRes?.success && todayCard?.published && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[rgba(0,210,198,0.08)] border border-[rgba(0,210,198,0.2)] text-xs text-[var(--neri-teal)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 rounded-full bg-[var(--neri-teal)] animate-ping opacity-75" />
              <span className="relative rounded-full bg-[var(--neri-teal)] h-1.5 w-1.5" />
            </span>
            Card is live — visible to subscribers
          </div>
        )}

        {error && <ErrorBanner message="Failed to load today's card." onRetry={refetch} />}

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today's Record"
            value={`${wins}-${losses}`}
            sub={pending > 0 ? `${pending} pending` : 'All settled'}
            accentColor="var(--neri-teal)"
            loading={isLoading}
          />
          <StatCard
            label="Total Units"
            value={formatUnits(totalUnits)}
            sub="Net today"
            accentColor={totalUnits >= 0 ? 'var(--neri-teal)' : 'var(--neri-orange)'}
            loading={isLoading}
          />
          <StatCard
            label="Total Picks"
            value={picks.length}
            sub={`${wins} wins · ${losses} losses`}
            accentColor="var(--neri-silver)"
            loading={isLoading}
          />
          <StatCard
            label="Win Rate"
            value={picks.length > 0 ? `${Math.round((wins / (wins + losses || 1)) * 100)}%` : '—'}
            sub="Today only"
            accentColor="var(--neri-teal-soft)"
            loading={isLoading}
          />
        </div>

        {/* Add pick modal */}
        {showAddPick && (
          <AddPickModal
            cardId={cardId}
            onClose={() => setShowAddPick(false)}
            onSubmit={async (form) => {
              const res = await createPick.mutateAsync({ cardId, form });
              if (res.success) { setShowAddPick(false); auditLog.pickCreated(res.data?.id ?? 'unknown', form); track({ event: 'pick_created', props: { sport: form.sport, units: form.units } }); }
            }}
            loading={createPick.isPending}
          />
        )}

        {/* Picks table */}
        <div className="neri-card overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--glass-border)]">
            <SectionHeader
              title="Today's Picks"
              subtitle={`${picks.length} pick${picks.length !== 1 ? 's' : ''} · ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            />
          </div>

          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : picks.length === 0 ? (
            <EmptyState
              icon={<CardIcon size={24} />}
              title="No picks yet today"
              description="Add your first pick to start building today's card."
              action={
                <Button variant="teal" size="sm" onClick={() => setShowAddPick(true)} icon={<PlusIcon size={13} />}>
                  Add First Pick
                </Button>
              }
            />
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
                    <th>Confidence</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Result</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {picks.map((pick) => (
                    <PickRow
                      key={pick.id}
                      pick={pick}
                      editingStatus={editingStatus}
                      onEditStatus={setEditingStatus}
                      onUpdateStatus={(status) => {
                        updateStatus.mutate({ pickId: pick.id, form: { status } });
                        setEditingStatus(null);
                      }}
                      onDelete={() => deletePick.mutate(pick.id)}
                    />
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

// ─── Pick Row ─────────────────────────────────────────────────────────────────
function PickRow({
  pick,
  editingStatus,
  onEditStatus,
  onUpdateStatus,
  onDelete,
}: {
  pick: Pick;
  editingStatus: string | null;
  onEditStatus: (id: string | null) => void;
  onUpdateStatus: (status: PickStatus) => void;
  onDelete: () => void;
}) {
  return (
    <tr>
      <td>
        <div className="flex items-center gap-2">
          <span className="text-base">{getSportEmoji(pick.sport)}</span>
          <span className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)]">{pick.sport}</span>
        </div>
      </td>
      <td>
        <div className="text-xs font-medium text-[var(--neri-silver)]">{pick.matchup}</div>
        {pick.notes && (
          <div className="text-[10px] text-[var(--neri-mute)] mt-0.5 max-w-[180px] truncate">{pick.notes}</div>
        )}
      </td>
      <td>
        <div className="text-xs font-semibold text-[var(--neri-silver)]">{pick.pick}</div>
      </td>
      <td>
        <span
          className="text-xs font-mono font-semibold tabular-nums"
          style={{ color: pick.odds.startsWith('+') ? 'var(--neri-teal)' : 'var(--neri-silver)' }}
        >
          {pick.odds}
        </span>
      </td>
      <td>
        <span className="text-xs tabular-nums text-[var(--neri-silver)]">{pick.units}u</span>
      </td>
      <td>
        <div className="flex items-center gap-1.5">
          <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pick.confidence}%`,
                background: `linear-gradient(90deg, ${getConfidenceColor(pick.confidence)}, ${getConfidenceColor(pick.confidence)}90)`,
              }}
            />
          </div>
          <span className="text-[10px] tabular-nums" style={{ color: getConfidenceColor(pick.confidence) }}>
            {pick.confidence}%
          </span>
        </div>
      </td>
      <td>
        <span className="text-[10px] text-[var(--neri-mute)]">
          {pick.gameTime ?? formatDateTime(pick.timestamp)}
        </span>
      </td>
      <td>
        {editingStatus === pick.id ? (
          <div className="flex items-center gap-1">
            <select
              className="neri-select text-[11px] py-1 px-2 rounded-lg"
              defaultValue={pick.status}
              onChange={(e) => onUpdateStatus(e.target.value as PickStatus)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button
              className="text-[var(--neri-mute)] hover:text-[var(--neri-silver)] p-1"
              onClick={() => onEditStatus(null)}
            >
              ✕
            </button>
          </div>
        ) : (
          <button onClick={() => onEditStatus(pick.id)}>
            <span className={cn('text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider cursor-pointer', getStatusClass(pick.status))}>
              {getStatusLabel(pick.status)}
            </span>
          </button>
        )}
      </td>
      <td>
        <span
          className={cn(
            'text-xs font-semibold tabular-nums',
            pick.result !== undefined && pick.result > 0 ? 'text-[var(--neri-teal)]' : pick.result !== undefined && pick.result < 0 ? 'text-[var(--neri-orange)]' : 'text-[var(--neri-mute)]',
          )}
        >
          {pick.result !== undefined ? formatUnits(pick.result) : '—'}
        </span>
      </td>
      <td>
        <button
          className="text-[var(--neri-mute)] hover:text-red-400 transition-colors p-1"
          onClick={onDelete}
          title="Delete pick"
        >
          <TrashIcon size={13} />
        </button>
      </td>
    </tr>
  );
}

// ─── Add Pick Modal ───────────────────────────────────────────────────────────
function AddPickModal({
  cardId,
  onClose,
  onSubmit,
  loading,
}: {
  cardId: string | null;
  onClose: () => void;
  onSubmit: (form: CreatePickForm) => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<CreatePickForm>({
    sport: 'NBA',
    matchup: '',
    pick: '',
    odds: '-110',
    confidence: 70,
    units: 1,
    notes: '',
    gameTime: '',
  });

  const set = (k: keyof CreatePickForm, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative neri-card p-6 w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">Add New Pick</h3>
          <button className="text-[var(--neri-mute)] hover:text-[var(--neri-silver)]" onClick={onClose}>
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Sport</label>
              <select className="neri-select w-full" value={form.sport} onChange={(e) => set('sport', e.target.value)}>
                {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Units</label>
              <input type="number" step="0.5" min="0.5" max="10" className="neri-input" value={form.units}
                onChange={(e) => set('units', parseFloat(e.target.value))} />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Matchup</label>
            <input type="text" className="neri-input" placeholder="Lakers vs Celtics" value={form.matchup}
              onChange={(e) => set('matchup', e.target.value)} />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Pick</label>
            <input type="text" className="neri-input" placeholder="Lakers -3.5 / Over 221.5" value={form.pick}
              onChange={(e) => set('pick', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Odds</label>
              <input type="text" className="neri-input" placeholder="-110" value={form.odds}
                onChange={(e) => set('odds', e.target.value)} />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Game Time</label>
              <input type="text" className="neri-input" placeholder="7:30 PM ET" value={form.gameTime}
                onChange={(e) => set('gameTime', e.target.value)} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)]">Confidence</label>
              <span className="text-xs font-semibold tabular-nums" style={{ color: getConfidenceColor(form.confidence) }}>
                {form.confidence}%
              </span>
            </div>
            <input
              type="range" min="1" max="100"
              value={form.confidence}
              onChange={(e) => set('confidence', parseInt(e.target.value))}
              className="w-full accent-[#00D2C6]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Notes (optional)</label>
            <textarea rows={2} className="neri-input resize-none" placeholder="Signal notes, market insights…"
              value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="ghost" size="md" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            variant="teal"
            size="md"
            className="flex-1"
            loading={loading}
            onClick={() => onSubmit(form)}
          >
            Add Pick
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Inline Icons ─────────────────────────────────────────────────────────────
function PlusIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
}
function RefreshIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" /></svg>;
}
function SendIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>;
}
function TrashIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" /></svg>;
}
function CloseIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
}
function CardIcon({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
}
