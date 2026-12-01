import { useEffect, useState } from 'react';
import { Clock, PauseCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { evaluateTicketSla } from '../../services/slaEngine';

function formatLiveCounter(ms) {
  const absSeconds = Math.max(0, Math.floor(Math.abs(ms) / 1000));
  const hours = Math.floor(absSeconds / 3600);
  const mins = Math.floor((absSeconds % 3600) / 60);
  const secs = absSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  const core = hours > 0 ? `${hours}h ${pad(mins)}m ${pad(secs)}s` : `${pad(mins)}m ${pad(secs)}s`;
  return ms < 0 ? `-${core}` : core;
}

export function SlaCountdown({ ticket, compact = false }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (
      ticket.status === 'Resolved' ||
      ticket.status === 'Closed' ||
      ticket.status === 'Waiting on Client'
    ) {
      return undefined;
    }
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ticket.status]);

  const sla = evaluateTicketSla(ticket, nowMs);

  if (sla.health === 'Paused') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-500/15 px-2.5 py-1 text-[11px] font-semibold text-slate-300 ring-1 ring-inset ring-slate-400/25">
        <PauseCircle className="h-3 w-3 text-slate-400" aria-hidden="true" />
        Paused (Client)
      </span>
    );
  }

  if (sla.health === 'Met') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
        <CheckCircle2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
        Closed in SLA
      </span>
    );
  }

  const targetMs = !ticket.firstRespondedAt
    ? sla.firstResponseDeadlineMs
    : sla.resolutionDeadlineMs;
  const deltaMs = targetMs - nowMs;

  const toneClass =
    sla.health === 'Breached'
      ? 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-500/35'
      : sla.health === 'At Risk'
      ? 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-500/35'
      : 'bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-500/30';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${toneClass}`}
    >
      {sla.health === 'Breached' ? (
        <ShieldAlert className="cf-pulse-soft h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
      ) : (
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {compact ? formatLiveCounter(deltaMs) : `${sla.phase}: ${formatLiveCounter(deltaMs)}`}
      </span>
    </span>
  );
}
