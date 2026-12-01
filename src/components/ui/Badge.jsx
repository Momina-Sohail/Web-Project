const TONE_MAP = {
  navy: 'bg-[#0B1F3A] text-white ring-[#0B1F3A]',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function Badge({ children, tone = 'slate', className = '' }) {
  const toneClasses = TONE_MAP[tone] || TONE_MAP.slate;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
}
