import posthog from 'posthog-js';

export function initPostHog() {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key) {
    console.info('[NERI] PostHog key not configured — analytics disabled.');
    return;
  }

  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false, // manual events only in admin dashboard
    persistence: 'localStorage',
    loaded: (ph) => {
      if (import.meta.env.MODE === 'development') ph.opt_out_capturing();
    },
  });
}

// ─── Typed event catalog ──────────────────────────────────────────────────────
type DashboardEvent =
  | { event: 'dashboard_login'; props: { method: 'password' | 'google' | 'apple' | 'otp' } }
  | { event: 'dashboard_logout'; props?: Record<string, never> }
  | { event: 'pick_created'; props: { sport: string; units: number } }
  | { event: 'pick_status_updated'; props: { status: string } }
  | { event: 'card_published'; props: { pickCount: number } }
  | { event: 'waitlist_approved'; props?: Record<string, never> }
  | { event: 'waitlist_rejected'; props?: Record<string, never> }
  | { event: 'waitlist_exported'; props?: Record<string, never> }
  | { event: 'proof_wall_viewed'; props: { period: string } }
  | { event: 'archive_searched'; props: { query: string } }
  | { event: 'subscriber_viewed'; props?: Record<string, never> }
  | { event: 'contact_replied'; props?: Record<string, never> }
  | { event: 'settings_saved'; props?: Record<string, never> }
  | { event: 'audit_log_viewed'; props?: Record<string, never> }
  | { event: 'security_center_viewed'; props?: Record<string, never> }
  | { event: 'session_revoked'; props?: Record<string, never> }
  | { event: 'mfa_enabled'; props?: Record<string, never> }
  | { event: 'mfa_disabled'; props?: Record<string, never> };

export function track(entry: DashboardEvent) {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.capture(entry.event, entry.props ?? {});
}

export function identifyUser(id: string, props: { email: string; role: string; name: string }) {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.identify(id, props);
}

export function resetAnalytics() {
  if (!import.meta.env.VITE_POSTHOG_KEY) return;
  posthog.reset();
}

export default posthog;
