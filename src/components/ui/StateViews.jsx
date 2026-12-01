import { AlertTriangle, Inbox, Info, Loader2, RefreshCw, X } from 'lucide-react';

export function LoadingState({ label = 'Loading workspace data...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-10 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-blue-600" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-[#0B1F3A]">{label}</p>
      <p className="mt-1 text-xs text-slate-500">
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-[#0B1F3A]">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ title = 'Action Failed', message, onRetry, onDismiss }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
        <div>
          <p className="font-semibold text-rose-900">{title}</p>
          <p className="mt-0.5 text-rose-800">{message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 font-semibold text-white hover:bg-rose-700"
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
            className="rounded-md p-1 text-rose-700 hover:bg-rose-100"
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
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-[#0B1F3A]">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span>
          <strong>Demo Authentication &amp; Local State (Not Production Security):</strong> Session &amp; mutations run locally in your browser. Ready for Day 2 Supabase Auth &amp; PostgreSQL RLS.
        </span>
      </div>
      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200">
        No Backend DB Connected
      </span>
    </div>
  );
}
