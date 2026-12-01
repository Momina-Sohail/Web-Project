export function StatCard({ label, value, hint, icon: Icon, accent = 'blue' }) {
  const iconWrap =
    accent === 'rose'
      ? 'bg-rose-50 text-rose-600'
      : accent === 'amber'
      ? 'bg-amber-50 text-amber-600'
      : accent === 'emerald'
      ? 'bg-emerald-50 text-emerald-600'
      : 'bg-blue-50 text-blue-600';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconWrap}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
