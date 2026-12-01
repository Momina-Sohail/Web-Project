export function ProgressBar({ value = 0, tone = 'blue', size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColor =
    tone === 'navy'
      ? 'bg-[#0B1F3A]'
      : tone === 'emerald'
      ? 'bg-emerald-600'
      : tone === 'rose'
      ? 'bg-rose-600'
      : 'bg-blue-600';

  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${heightClass}`}>
      <div
        className={`${heightClass} rounded-full transition-all duration-300 ${barColor}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
