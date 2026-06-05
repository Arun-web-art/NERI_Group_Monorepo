/**
 * NERI Demo Mode
 *
 * Controlled exclusively by VITE_ENABLE_DEMO_MODE=true
 * In production this MUST be "false" or absent.
 *
 * All mock/fallback data in pages must be wrapped with isDemoMode() checks.
 * If demo mode is off and the API returns no data, show an empty state — never fake metrics.
 */
export function isDemoMode(): boolean {
  return import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';
}

/** Safe guard for a production data value — returns undefined if demo mode is off */
export function demoOnly<T>(value: T): T | undefined {
  return isDemoMode() ? value : undefined;
}

/** Throws a warning in development if demo data would leak to production */
export function warnIfProduction(label: string) {
  if (import.meta.env.MODE === 'production' && !isDemoMode()) {
    console.error(`[NERI SECURITY] Demo/mock data "${label}" reached production render. This is a bug.`);
  }
}
