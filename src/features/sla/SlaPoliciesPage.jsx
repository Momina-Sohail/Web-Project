import { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  PauseCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import {
  ESCALATION_TIERS,
  ONBOARDING_STAGES,
  TICKET_PRIORITIES,
} from '../../constants/slaRules';

function formatDeadline(ms) {
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SlaPoliciesPage({
  tickets = [],
  onSelectTicket,
  onNavigateTickets,
}) {
  const [healthFilter, setHealthFilter] = useState('ALL');

  const onTrackCount = tickets.filter((t) => t.sla.health === 'On Track').length;
  const atRiskCount = tickets.filter((t) => t.sla.health === 'At Risk').length;
  const breachedCount = tickets.filter((t) => t.sla.health === 'Breached').length;
  const pausedCount = tickets.filter((t) => t.sla.health === 'Paused').length;

  const filteredTickets = tickets.filter(
    (t) => healthFilter === 'ALL' || t.sla.health === healthFilter
  );

  return (
    <div className="space-y-6">
      {/* Client-side Engine Transparency Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/25 bg-[#0D1220] px-4 py-3 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
          <span>
            Live SLA deadlines and countdowns below are evaluated client-side by{' '}
            <code className="text-sky-300">src/services/slaEngine.js</code> for Day 1. Day 2 moves authoritative SLA stamping to{' '}
            <code className="text-indigo-300">GET /api/tickets/:id/sla</code>.
          </span>
        </div>
        <Badge tone="blue">Client-Side SLA Engine</Badge>
      </div>

      {/* SLA Health Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="On Track"
          value={onTrackCount}
          hint="< 75% SLA window elapsed"
          icon={CheckCircle2}
          accent="blue"
          onClick={() => setHealthFilter('On Track')}
        />
        <StatCard
          label="At Risk"
          value={atRiskCount}
          hint="≥ 75% elapsed · Tier 1 Alert"
          icon={AlertTriangle}
          accent="amber"
          onClick={() => setHealthFilter('At Risk')}
        />
        <StatCard
          label="Breached Tickets"
          value={breachedCount}
          hint="> 100% elapsed · Tier 2/3"
          icon={ShieldAlert}
          accent="rose"
          onClick={() => setHealthFilter('Breached')}
        />
        <StatCard
          label="Paused Tickets"
          value={pausedCount}
          hint="Waiting on Client clock pause"
          icon={PauseCircle}
          accent="indigo"
          onClick={() => setHealthFilter('Paused')}
        />
      </div>

      {/* Live SLA Monitoring Board */}
      <Card
        title="Live SLA Monitoring &amp; Countdown Board"
        subtitle="First Response & Resolution deadlines, remaining time, SLA health, and escalation tiers"
        action={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'Breached', 'At Risk', 'On Track', 'Paused', 'Met'].map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setHealthFilter(state)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  healthFilter === state
                    ? 'bg-indigo-500 text-white'
                    : 'border border-[rgba(148,163,184,0.18)] bg-[#0D1220] text-[#94A3B8] hover:text-white'
                }`}
              >
                {state === 'ALL' ? `All (${tickets.length})` : state}
              </button>
            ))}
          </div>
        }
        noPadding
      >
        {filteredTickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No tickets in this SLA state"
              description="Switch SLA health filters above to inspect other tickets."
              action={
                <button
                  type="button"
                  onClick={() => setHealthFilter('ALL')}
                  className="rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Show All Tickets
                </button>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
                <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Ticket &amp; Client</th>
                    <th scope="col" className="px-5 py-3.5">Priority</th>
                    <th scope="col" className="px-5 py-3.5">First Response Deadline</th>
                    <th scope="col" className="px-5 py-3.5">Resolution Deadline</th>
                    <th scope="col" className="px-5 py-3.5">Remaining Time &amp; Progress</th>
                    <th scope="col" className="px-5 py-3.5">SLA Health</th>
                    <th scope="col" className="px-5 py-3.5">Escalation Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
                  {filteredTickets.map((t) => {
                    const effectiveTier = Math.max(
                      t.escalationTier || 0,
                      t.sla.recommendedEscalationTier || 0
                    );
                    return (
                      <tr
                        key={t.id}
                        onClick={() => {
                          onSelectTicket?.(t.id);
                          onNavigateTickets?.();
                        }}
                        className="cursor-pointer transition-colors hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-sky-400">{t.id}</span>
                            <span className="text-[11px] text-[#94A3B8]">· {t.clientName}</span>
                          </div>
                          <p className="mt-0.5 max-w-xs truncate font-medium text-[#F8FAFC]">
                            {t.subject}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <PriorityBadge priority={t.priority} />
                        </td>
                        <td className="px-5 py-4 font-mono text-[11px] text-[#94A3B8]">
                          {formatDeadline(t.sla.firstResponseDeadlineMs)}
                          {t.firstRespondedAt && (
                            <span className="mt-0.5 block text-emerald-400">Responded</span>
                          )}
                        </td>
                        <td className="px-5 py-4 font-mono text-[11px] text-[#94A3B8]">
                          {formatDeadline(t.sla.resolutionDeadlineMs)}
                        </td>
                        <td className="w-52 px-5 py-4">
                          <div className="space-y-1.5">
                            <SlaCountdown ticket={t} compact />
                            <ProgressBar
                              value={t.sla.elapsedPercent}
                              size="sm"
                              tone={
                                t.sla.health === 'Breached'
                                  ? 'rose'
                                  : t.sla.health === 'At Risk'
                                  ? 'amber'
                                  : t.sla.health === 'Met'
                                  ? 'emerald'
                                  : 'indigo'
                              }
                            />
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <SlaHealthBadge health={t.sla.health} />
                        </td>
                        <td className="px-5 py-4">
                          {effectiveTier > 0 ? (
                            <Badge tone={effectiveTier >= 2 ? 'rose' : 'amber'}>
                              Tier {effectiveTier}
                            </Badge>
                          ) : (
                            <span className="text-[#94A3B8]">None</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile SLA Cards */}
            <div className="divide-y divide-[rgba(148,163,184,0.1)] lg:hidden">
              {filteredTickets.map((t) => {
                const effectiveTier = Math.max(
                  t.escalationTier || 0,
                  t.sla.recommendedEscalationTier || 0
                );
                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      onSelectTicket?.(t.id);
                      onNavigateTickets?.();
                    }}
                    className="space-y-2.5 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-sky-400">{t.id}</span>
                        <PriorityBadge priority={t.priority} />
                        <SlaHealthBadge health={t.sla.health} />
                      </div>
                      {effectiveTier > 0 && (
                        <Badge tone={effectiveTier >= 2 ? 'rose' : 'amber'}>
                          Tier {effectiveTier}
                        </Badge>
                      )}
                    </div>
                    <p className="font-semibold text-[#F8FAFC]">{t.subject}</p>
                    <SlaCountdown ticket={t} />
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-[#94A3B8]">
                      <span>Resp: {formatDeadline(t.sla.firstResponseDeadlineMs)}</span>
                      <span>Res: {formatDeadline(t.sla.resolutionDeadlineMs)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>

      {/* SLA Deadline Matrix */}
      <Card
        title="Ticket Priorities &amp; SLA Deadlines"
        subtitle="Contractual First Response and Resolution windows enforced by ClientFlow SLA Engine"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
            <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">First Response Target</th>
                <th className="px-5 py-3.5">Resolution Target</th>
                <th className="px-5 py-3.5">Coverage Window</th>
                <th className="px-5 py-3.5">Qualification Criteria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
              {Object.values(TICKET_PRIORITIES).map((item) => (
                <tr key={item.code} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <PriorityBadge priority={item.code} />
                  </td>
                  <td className="px-5 py-4 font-mono font-semibold text-[#F8FAFC]">
                    {item.firstResponseMinutes < 60
                      ? `${item.firstResponseMinutes} mins`
                      : `${item.firstResponseMinutes / 60} hour${
                          item.firstResponseMinutes > 60 ? 's' : ''
                        }`}
                  </td>
                  <td className="px-5 py-4 font-mono font-semibold text-[#F8FAFC]">
                    {item.resolutionMinutes / 60} hours
                  </td>
                  <td className="px-5 py-4 text-[#94A3B8]">{item.coverage}</td>
                  <td className="max-w-md px-5 py-4 leading-relaxed text-[#94A3B8]">
                    {item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Escalation Tiers */}
        <Card
          title="Escalation Rules (Tier 1 → Tier 3)"
          subtitle="Automated and manual triggers protecting contractual SLAs"
          action={<Clock className="h-4 w-4 text-amber-400" aria-hidden="true" />}
        >
          <div className="space-y-3.5">
            {ESCALATION_TIERS.map((tier) => (
              <div
                key={tier.tier}
                className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-[#F8FAFC]">{tier.name}</h4>
                  <Badge tone={tier.tier === 3 ? 'rose' : tier.tier === 2 ? 'amber' : 'blue'}>
                    Tier {tier.tier}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  <span className="font-semibold text-[#F8FAFC]">Trigger:</span> {tier.trigger}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  <span className="font-semibold text-[#F8FAFC]">Action:</span> {tier.action}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Onboarding Gate Rules */}
        <Card
          title="Onboarding 5-Stage Gate Rules"
          subtitle="Sequential stage governance from kickoff to hypercare"
          action={<ArrowRight className="h-4 w-4 text-indigo-400" aria-hidden="true" />}
        >
          <div className="space-y-3">
            {ONBOARDING_STAGES.map((stage) => (
              <div
                key={stage.stage}
                className="flex items-start gap-3 rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 font-mono text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                  {stage.stage}
                </span>
                <div className="text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#F8FAFC]">{stage.name}</span>
                    <span className="text-[11px] text-sky-400">· {stage.owner}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#94A3B8]">{stage.gateRule}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
