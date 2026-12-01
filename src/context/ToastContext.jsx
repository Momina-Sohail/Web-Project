import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    border: 'border-emerald-500/30',
    bg: 'bg-[#111827]/95',
    iconWrap: 'bg-emerald-500/15 text-emerald-400',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-amber-500/30',
    bg: 'bg-[#111827]/95',
    iconWrap: 'bg-amber-500/15 text-amber-400',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-red-500/35',
    bg: 'bg-[#111827]/95',
    iconWrap: 'bg-red-500/15 text-red-400',
    Icon: XCircle,
  },
  info: {
    border: 'border-indigo-500/30',
    bg: 'bg-[#111827]/95',
    iconWrap: 'bg-indigo-500/15 text-indigo-400',
    Icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description = '', tone = 'info', duration = 4200 }) => {
      const id = `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      addToast,
      dismissToast,
      success: (title, description) => addToast({ title, description, tone: 'success' }),
      warning: (title, description) => addToast({ title, description, tone: 'warning' }),
      error: (title, description) => addToast({ title, description, tone: 'error', duration: 5500 }),
      info: (title, description) => addToast({ title, description, tone: 'info' }),
    }),
    [addToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.tone] || TOAST_STYLES.info;
          const Icon = style.Icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`cf-toast-enter pointer-events-auto flex items-start gap-3 rounded-xl border ${style.border} ${style.bg} p-3.5 shadow-2xl shadow-black/60 backdrop-blur-md`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#F8FAFC]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#94A3B8]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      addToast: () => {},
      dismissToast: () => {},
      success: () => {},
      warning: () => {},
      error: () => {},
      info: () => {},
    };
  }
  return ctx;
}
