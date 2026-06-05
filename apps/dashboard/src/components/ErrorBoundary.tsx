import React from 'react';
import { captureError } from '@/lib/sentry';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  context?: string; // e.g. "ProofWall", "AuthFlow"
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  eventId: string | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, eventId: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    captureError(error, {
      context: this.props.context ?? 'unknown',
      componentStack: info.componentStack,
    });
    console.error(`[NERI ErrorBoundary:${this.props.context}]`, error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, eventId: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
          <div className="w-16 h-16 rounded-2xl neri-glass grid place-items-center mb-5 text-[var(--neri-orange)]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <h2 className="font-['Space_Grotesk'] text-lg font-semibold text-[var(--neri-silver)] mb-2">
            Something went wrong
          </h2>
          <p className="text-sm text-[var(--neri-mute)] max-w-sm mb-1">
            {this.props.context ? `Error in ${this.props.context}` : 'An unexpected error occurred.'}
          </p>
          {this.state.error && (
            <code className="block mt-2 mb-5 text-[10px] text-[var(--neri-mute)] bg-white/5 rounded-lg px-3 py-2 max-w-md text-left overflow-auto">
              {this.state.error.message}
            </code>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={this.handleReset}
              className="neri-btn-teal px-5 py-2.5 rounded-full text-sm font-medium text-[var(--neri-bg-0)]"
            >
              Try Again
            </button>
            <button
              onClick={this.handleReload}
              className="neri-btn-ghost px-5 py-2.5 rounded-full text-sm font-medium"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ─── Lightweight functional wrapper ──────────────────────────────────────────
export function PageErrorBoundary({
  children,
  context,
}: {
  children: React.ReactNode;
  context?: string;
}) {
  return <ErrorBoundary context={context}>{children}</ErrorBoundary>;
}
