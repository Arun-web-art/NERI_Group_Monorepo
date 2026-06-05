import * as Sentry from '@sentry/react';

export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) {
    console.info('[NERI] Sentry DSN not configured — error tracking disabled.');
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || 'production',
    release: `neri-dashboard@${import.meta.env.VITE_APP_VERSION || '1.0.0'}`,
    // Only capture in non-dev
    enabled: import.meta.env.MODE !== 'development',
    tracesSampleRate: 0.2,
    beforeSend(event) {
      // PII scrubbing handled server-side by Sentry relay
      return event;
    },
  });
}

// Convenience — capture a dashboard event manually
export function captureError(err: unknown, context?: Record<string, unknown>) {
  if (err instanceof Error) {
    Sentry.captureException(err, { extra: context });
  } else {
    Sentry.captureMessage(String(err), { extra: context });
  }
}

export { Sentry };
