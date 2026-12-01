import { AlertTriangle, Inbox, Info, Loader2, RefreshCw, X } from 'lucide-react';

export function LoadingState({ label = 'Loading workspace data...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="cf-page-enter flex flex-col items-center justify-center rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-12 text-center shadow-lg shadow-black/25"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 ring-1 ring-indigo-500/30">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-semibold text-[#F8FAFC]">{label}</p>
      <p className="mt-1 text-xs text-[#94A3B8]">
        Routing through ClientFlow API middleware...
      </p>
    </div>
  );
}

export function EmptyState({
  title = 'No items found',
  description = 'Try clearing filters or creating a new record.',
  action,
  icon: Icon = Inbox,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(148,163,184,0.2)] bg-[#0D1220]/70 p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172033] text-[#94A3B8] ring-1 ring-white/10">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-[#F8FAFC]">{title}</h4>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#94A3B8]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ title = 'Action Failed', message, onRetry, onDismiss }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="cf-page-enter flex flex-col justify-between gap-3 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
        <div>
          <p className="font-semibold text-red-200">{title}</p>
          <p className="mt-0.5 text-red-300/90">{message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 font-semibold text-white transition-colors hover:bg-red-500"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="rounded-md p-1 text-red-300 transition-colors hover:bg-red-500/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function DemoModeBanner() {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-indigo-500/25 bg-[#0D1220] px-4 py-2.5 text-xs text-[#94A3B8]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-400">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span>
          <strong className="text-[#F8FAFC]">Demo Authentication &amp; Local State:</strong>{' '}
          Session &amp; mutations run locally in browser memory. Day 2 connects Supabase Auth &amp; PostgreSQL RLS.
        </span>
      </div>
      <span className="rounded-full bg-[#172033] px-2.5 py-0.5 text-[11px] font-semibold text-sky-300 ring-1 ring-sky-500/25">
        Day 1 Local Engine
      </span>
    </div>
  );
}
