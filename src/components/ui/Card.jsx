export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  noPadding = false,
  elevated = false,
}) {
  return (
    <section
      className={`rounded-2xl border border-[rgba(148,163,184,0.14)] ${
        elevated ? 'bg-[#172033]' : 'bg-[#111827]'
      } shadow-lg shadow-black/25 transition-colors ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(148,163,184,0.12)] px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h3 className="text-sm font-semibold tracking-tight text-[#F8FAFC]">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#94A3B8]">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}
