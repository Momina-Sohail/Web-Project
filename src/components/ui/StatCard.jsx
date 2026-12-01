export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'indigo',
  trend,
  onClick,
}) {
  const accentMap = {
    indigo: {
      wrap: 'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25',
      glow: 'from-indigo-500/10',
    },
    blue: {
      wrap: 'bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25',
      glow: 'from-sky-500/10',
    },
    emerald: {
      wrap: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25',
      glow: 'from-emerald-500/10',
    },
    amber: {
      wrap: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25',
      glow: 'from-amber-500/10',
    },
    rose: {
      wrap: 'bg-red-500/15 text-red-400 ring-1 ring-red-500/25',
      glow: 'from-red-500/10',
    },
  };

  const styles = accentMap[accent] || accentMap.indigo;
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`cf-card-interactive relative w-full overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-5 text-left shadow-lg shadow-black/25 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${styles.glow} to-transparent opacity-60`}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            {label}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-[26px]">
              {value}
            </p>
            {trend && (
              <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-white/10">
                {trend}
              </span>
            )}
          </div>
          {hint && <p className="mt-1.5 truncate text-xs text-[#94A3B8]">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.wrap}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </Component>
  );
}
