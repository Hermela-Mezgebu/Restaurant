'use client';

import { Info, RefreshCw } from 'lucide-react';

interface DemoModeBannerProps {
  reason?: 'offline' | 'empty' | 'server-error';
  serverErrorMessage?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export default function DemoModeBanner({
  reason = 'offline',
  serverErrorMessage,
  message,
  onRetry,
  retrying = false,
  className = '',
}: DemoModeBannerProps) {
  const defaultMessage =
    reason === 'empty'
      ? 'No live listings found yet. Displaying curated demo restaurants for preview.'
      : reason === 'server-error'
        ? `Demo Mode: Backend returned a server error (${
            serverErrorMessage || 'HTTP 500'
          }). Showing sample restaurant data until the backend is ready.`
        : 'Demo Mode: Backend server is currently unreachable. Showing sample restaurant data for preview.';

  return (
    <div
      role="status"
      className={`flex flex-col gap-3 rounded-2xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-warning sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <Info className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" aria-hidden="true" />
        <span className="font-medium">{message || defaultMessage}</span>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-warning/40 bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:bg-surface-muted disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {retrying ? 'Checking...' : 'Retry Live API'}
        </button>
      )}
    </div>
  );
}
