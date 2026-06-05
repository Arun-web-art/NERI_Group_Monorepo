import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { PickStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUnits(units: number): string {
  const sign = units > 0 ? '+' : '';
  return `${sign}${units.toFixed(1)}u`;
}

export function formatOdds(odds: string): string {
  return odds.startsWith('-') || odds.startsWith('+') ? odds : `+${odds}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function getStatusClass(status: PickStatus): string {
  switch (status) {
    case 'win':    return 'status-win';
    case 'loss':   return 'status-loss';
    case 'push':   return 'status-push';
    case 'pending': return 'status-pending';
    default:       return 'status-pending';
  }
}

export function getStatusLabel(status: PickStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 80) return 'var(--neri-teal)';
  if (confidence >= 60) return 'var(--neri-teal-soft)';
  if (confidence >= 40) return 'var(--neri-orange-soft)';
  return 'var(--neri-orange)';
}

export function calculateRecord(wins: number, losses: number, pushes?: number): string {
  if (pushes && pushes > 0) return `${wins}-${losses}-${pushes}`;
  return `${wins}-${losses}`;
}

export function calculateROI(units: number, totalBets: number): number {
  if (totalBets === 0) return 0;
  return (units / totalBets) * 100;
}

export function truncate(str: string, len: number): string {
  return str.length > len ? str.slice(0, len) + '…' : str;
}

export function getSportEmoji(sport: string): string {
  const map: Record<string, string> = {
    NBA: '🏀',
    NFL: '🏈',
    MLB: '⚾',
    NHL: '🏒',
    'NCAA Football': '🏈',
    'NCAA Basketball': '🏀',
    Soccer: '⚽',
    MMA: '🥊',
    Other: '🎯',
  };
  return map[sport] || '🎯';
}

// Generate mock data for development / demo
export function generateMockProofData(days = 30) {
  const data = [];
  let cumulative = 0;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const wins = Math.floor(Math.random() * 4) + 1;
    const losses = Math.floor(Math.random() * 3);
    const units = wins * (Math.random() * 1.5 + 0.5) - losses * (Math.random() * 1.2 + 0.3);
    cumulative += units;
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      units: parseFloat(units.toFixed(2)),
      cumulative: parseFloat(cumulative.toFixed(2)),
      wins,
      losses,
    });
  }
  return data;
}

export function generateMockPicks() {
  const sports = ['NBA', 'NFL', 'MLB', 'NHL'] as const;
  const statuses: PickStatus[] = ['win', 'win', 'win', 'loss', 'pending', 'push'];
  const matchups = [
    'Lakers vs Celtics', 'Chiefs vs Ravens', 'Yankees vs Red Sox',
    'Maple Leafs vs Bruins', 'Warriors vs Nuggets', 'Cowboys vs Eagles',
    'Dodgers vs Giants', 'Oilers vs Avalanche',
  ];

  return Array.from({ length: 8 }, (_, i) => ({
    id: `pick-${i + 1}`,
    sport: sports[i % sports.length],
    matchup: matchups[i],
    pick: i % 2 === 0 ? `${matchups[i].split(' vs ')[0]} -3.5` : `Over 221.5`,
    odds: i % 3 === 0 ? '-110' : i % 3 === 1 ? '-115' : '+105',
    confidence: Math.floor(Math.random() * 40) + 55,
    units: parseFloat((Math.random() * 2 + 0.5).toFixed(1)),
    status: statuses[i % statuses.length],
    result: statuses[i % statuses.length] === 'win' ? 0.91 : statuses[i % statuses.length] === 'loss' ? -1 : undefined,
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
    notes: i === 0 ? 'Strong line movement + sharp money indicator' : undefined,
    gameTime: `${7 + (i % 4)}:${i % 2 === 0 ? '00' : '30'} PM ET`,
  }));
}
