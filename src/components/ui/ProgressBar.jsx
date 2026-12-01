export function ProgressBar({ value = 0, tone = 'indigo', size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColor =
    tone === 'navy' || tone === 'indigo'
      ? 'bg-gradient-to-r from-indigo-500 to-sky-400'
      : tone === 'emerald'
      ? 'bg-emerald-500'
      : tone === 'amber'
      ? 'bg-amber-500'
      : tone === 'rose'
      ? 'bg-red-500'
      : 'bg-sky-500';

  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-inset ring-white/5 ${heightClass}`}
    >
      <div
        className={`${heightClass} cf-bar-enter rounded-full transition-all duration-500 ease-out ${barColor}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
