import React from 'react';
import { cn } from '@/lib/utils';

// ─── Button ───────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'teal' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--neri-bg-0)]';

  const variants = {
    primary: 'neri-btn-primary focus:ring-[var(--neri-orange)]',
    teal: 'neri-btn-teal focus:ring-[var(--neri-teal)]',
    ghost: 'neri-btn-ghost focus:ring-[var(--neri-teal)]',
    danger: 'bg-red-900/30 border border-red-500/30 text-red-400 hover:bg-red-900/50 hover:border-red-500/50 focus:ring-red-500',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-5 py-2.5',
    lg: 'text-sm px-7 py-3.5',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], (disabled || loading) && 'opacity-50 cursor-not-allowed', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon}
      {children}
    </button>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'teal' | 'orange' | 'mute' | 'win' | 'loss' | 'push' | 'pending';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, variant = 'teal', size = 'md', className }: BadgeProps) {
  const variants = {
    teal: 'bg-[rgba(0,210,198,0.12)] text-[var(--neri-teal)] border border-[rgba(0,210,198,0.25)]',
    orange: 'bg-[rgba(240,100,35,0.12)] text-[var(--neri-orange)] border border-[rgba(240,100,35,0.25)]',
    mute: 'bg-white/5 text-[var(--neri-mute)] border border-white/10',
    win: 'status-win',
    loss: 'status-loss',
    push: 'status-push',
    pending: 'status-pending',
  };
  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full font-semibold uppercase tracking-wider', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-lg bg-white/5', className)} />
  );
}

export function CardSkeleton() {
  return (
    <div className="neri-card p-6 space-y-4">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
  trend?: { value: string; positive: boolean };
  accentColor?: string;
  loading?: boolean;
}

export function StatCard({ label, value, sub, icon, trend, accentColor = 'var(--neri-teal)', loading = false }: StatCardProps) {
  if (loading) return <CardSkeleton />;

  return (
    <div className="neri-card p-6 relative overflow-hidden group">
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at 0% 0%, ${accentColor}10, transparent 60%)` }}
      />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--neri-mute)]">{label}</div>
          {icon && (
            <div className="w-8 h-8 rounded-lg grid place-items-center" style={{ background: `${accentColor}15`, color: accentColor }}>
              {icon}
            </div>
          )}
        </div>
        <div className="text-2xl font-['Space_Grotesk'] font-bold tabular-nums" style={{ color: accentColor }}>
          {value}
        </div>
        {sub && <div className="mt-1 text-xs text-[var(--neri-mute)]">{sub}</div>}
        {trend && (
          <div className={cn('mt-3 inline-flex items-center gap-1 text-xs font-medium', trend.positive ? 'text-[var(--neri-teal)]' : 'text-[var(--neri-orange)]')}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <path d={trend.positive ? 'M5 2l4 6H1z' : 'M5 8L1 2h8z'} />
            </svg>
            {trend.value}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      {icon && (
        <div className="w-16 h-16 rounded-2xl neri-glass grid place-items-center mb-5 text-[var(--neri-mute)]">
          {icon}
        </div>
      )}
      <div className="text-sm font-semibold text-[var(--neri-silver)] mb-2">{title}</div>
      {description && <p className="text-xs text-[var(--neri-mute)] max-w-xs mb-5">{description}</p>}
      {action}
    </div>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px bg-white/5', className)} />;
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="animate-spin text-[var(--neri-teal)]"
      width={size}
      height={size}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action }: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-lg font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[var(--neri-mute)]">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// ─── Error Banner ─────────────────────────────────────────────────────────────
export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-900/20 border border-red-500/20 text-red-400 text-sm">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs underline hover:no-underline">Retry</button>
      )}
    </div>
  );
}
