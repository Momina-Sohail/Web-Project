const TONE_MAP = {
  navy: 'bg-indigo-500/15 text-indigo-300 ring-indigo-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-300 ring-indigo-500/30',
  blue: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  sky: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  slate: 'bg-slate-500/15 text-slate-300 ring-slate-400/25',
  emerald: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  rose: 'bg-red-500/15 text-red-300 ring-red-500/30',
};

export function Badge({ children, tone = 'slate', className = '' }) {
  const toneClasses = TONE_MAP[tone] || TONE_MAP.slate;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
}
