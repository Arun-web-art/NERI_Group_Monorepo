import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { initSentry } from './lib/sentry';
import { initPostHog } from './lib/analytics';
import './styles/globals.css';

// ── Initialise observability BEFORE rendering ─────────────────────────────────
initSentry();
initPostHog();

// ── Guard: block demo data in production ──────────────────────────────────────
if (
  import.meta.env.MODE === 'production' &&
  import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'
) {
  console.error(
    '[NERI CRITICAL] VITE_ENABLE_DEMO_MODE=true in a production build. ' +
    'This MUST be removed before deploying. Fake metrics will be visible to admins.',
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: 1 },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
