// ─── Pick / Card Types ────────────────────────────────────────────────────────

export type PickStatus = 'pending' | 'win' | 'loss' | 'push';

export type Sport = 'NBA' | 'NFL' | 'MLB' | 'NHL' | 'NCAA Football' | 'NCAA Basketball' | 'Soccer' | 'MMA' | 'Other';

export interface Pick {
  id: string;
  sport: Sport;
  matchup: string;
  pick: string;
  odds: string;
  confidence: number; // 1–100
  units: number;
  status: PickStatus;
  result?: number; // actual units won/lost
  timestamp: string; // ISO
  notes?: string;
  league?: string;
  gameTime?: string;
}

export interface NeriCard {
  id: string;
  date: string; // YYYY-MM-DD
  picks: Pick[];
  totalPicks: number;
  wins: number;
  losses: number;
  pushes: number;
  totalUnits: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Proof / Analytics Types ──────────────────────────────────────────────────

export interface ProofSummary {
  today: PerformancePeriod;
  week: PerformancePeriod;
  month: PerformancePeriod;
  year: PerformancePeriod;
  allTime: PerformancePeriod;
  currentStreak: Streak;
  roi: number;
  totalBets: number;
}

export interface PerformancePeriod {
  wins: number;
  losses: number;
  pushes: number;
  units: number;
  roi: number;
  winRate: number;
}

export interface Streak {
  type: 'win' | 'loss';
  count: number;
}

export interface ProofDataPoint {
  date: string;
  units: number;
  cumulative: number;
  wins: number;
  losses: number;
}

// ─── Subscriber / Auth Types ──────────────────────────────────────────────────

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  plan: 'weekly';
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  sport?: string;
  joinedAt: string;
  renewsAt?: string;
  totalPaid: number;
}

export interface EarlyAccessUser {
  id: string;
  name: string;
  email: string;
  sport: string;
  phone?: string;
  source?: string;
  waitlistRank: number;
  referralCode: string;
  status: 'pending' | 'approved' | 'rejected';
  welcomeEmailSent: boolean;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

// ─── Dashboard / UI Types ─────────────────────────────────────────────────────

export interface DashboardStats {
  totalSubscribers: number;
  activeSubscribers: number;
  weeklyRevenue: number;
  totalEarlyAccess: number;
  todayRecord: string;
  weekRecord: string;
  monthRecord: string;
  totalUnits: number;
  roi: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AdminUser | null;
  token: string | null;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'editor';
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ─── Form Types ───────────────────────────────────────────────────────────────

export interface CreatePickForm {
  sport: Sport;
  matchup: string;
  pick: string;
  odds: string;
  confidence: number;
  units: number;
  notes?: string;
  gameTime?: string;
}

export interface UpdatePickStatusForm {
  status: PickStatus;
  result?: number;
}

export interface LoginForm {
  email: string;
  password: string;
}

// ─── Enterprise Auth / Security Types ─────────────────────────────────────────

export type UserRole = 'super_admin' | 'admin' | 'analyst' | 'support' | 'editor';

export interface ActiveSession {
  id: string;
  userId: string;
  deviceName: string;
  browser: string;
  os: string;
  ipAddress: string;
  location?: string;
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
  suspicious?: boolean;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: AuditAction;
  entity: string;
  entityId?: string;
  previousValue?: unknown;
  newValue?: unknown;
  ipAddress: string;
  userAgent?: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

export type AuditAction =
  | 'auth.login'
  | 'auth.logout'
  | 'auth.login_failed'
  | 'auth.password_reset'
  | 'auth.mfa_enabled'
  | 'auth.mfa_disabled'
  | 'auth.session_revoked'
  | 'card.created'
  | 'card.published'
  | 'card.unpublished'
  | 'pick.created'
  | 'pick.updated'
  | 'pick.deleted'
  | 'pick.result_set'
  | 'subscriber.updated'
  | 'waitlist.approved'
  | 'waitlist.rejected'
  | 'contact.resolved'
  | 'settings.changed'
  | 'user.role_changed';

export interface MFAStatus {
  enabled: boolean;
  type?: 'totp' | 'sms';
  recoveryCodes?: number; // remaining count
  enrolledAt?: string;
}

// ─── Enhanced Subscriber (enterprise fields) ──────────────────────────────────
export interface SubscriberEnhanced extends Subscriber {
  lastLoginAt?: string;
  subscriptionAge?: number; // days
  churnRisk?: 'low' | 'medium' | 'high';
  trialEndsAt?: string;
  paymentMethod?: 'card' | 'paypal';
  notes?: string;
}

// ─── Enhanced Contact / CRM ───────────────────────────────────────────────────
export interface ContactInquiryEnhanced extends ContactInquiry {
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  owner?: string;
  tags: string[];
  resolvedAt?: string;
  updatedAt: string;
}

// ─── Proof Analytics (sport breakdown) ────────────────────────────────────────
export interface SportPerformance {
  sport: string;
  wins: number;
  losses: number;
  pushes: number;
  units: number;
  roi: number;
  winRate: number;
  totalBets: number;
}
