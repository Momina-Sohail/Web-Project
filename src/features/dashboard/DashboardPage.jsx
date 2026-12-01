import {
  CheckCircle2,
  Clock,
  AlertOctagon,
  ShieldAlert,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge } from '../../components/ui/Badge';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { computeOnboardingProgress } from '../../services/onboardingService';
import { computeTicketMetrics } from '../../services/ticketService';
import { ONBOARDING_STAGES } from '../../constants/slaRules';
import { ROLES } from '../../constants/roles';

export function DashboardPage({
  clients,
  milestones,
  tickets,
  activity,
  onNavigate,
  onSelectTicket,
}) {
  const { user, roleMeta } = useAuth();
  const metrics = computeTicketMetrics(tickets);
  const priorityTickets = tickets
    .filter((t) => t.status !== 'Resolved' && t.status !== 'Closed')
    .sort((a, b) => a.priority.localeCompare(b.priority))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-[#0D1220] to-[#172033] p-5 text-[#F8FAFC] shadow-lg sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="indigo">{roleMeta.label} View</Badge>
            <span className="text-xs text-[#94A3B8]">• {user.title}</span>
          </div>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#F8FAFC]">
            Welcome back, {user.name}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#94A3B8]">
            {roleMeta.description}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => onNavigate('onboarding')}
            className="rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#111827] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#172033]"
          >
            View Onboarding
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tickets')}
            className="rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
          >
            Open Triage Queue
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={user.role === ROLES.CLIENT ? 'Active Onboarding' : 'Client Onboardings'}
          value={clients.length}
          hint={
            user.role === ROLES.CLIENT
              ? 'Stage 4: UAT & Sign-Off'
              : `${clients.filter((c) => c.healthStatus === 'At Risk').length} account flagged At Risk`
          }
          icon={Layers}
          accent="indigo"
        />
        <StatCard
          label="SLA Compliance"
          value={`${metrics.complianceRate}%`}
          hint="Target ≥ 95% across P1–P4 tiers"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Open Support Tickets"
          value={metrics.openCount}
          hint={`${metrics.atRisk} approaching SLA threshold`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Breached / Escalated"
          value={`${metrics.breached} / ${metrics.escalated}`}
          hint="Immediate triage & Admin review"
          icon={AlertOctagon}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title="SLA Triage Spotlight"
          subtitle="Active tickets ordered by priority and SLA risk"
          action={
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              All tickets <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
          noPadding
        >
          <div className="divide-y divide-[rgba(148,163,184,0.1)]">
            {priorityTickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => {
                  onSelectTicket(ticket.id);
                  onNavigate('tickets');
                }}
                className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-400">
                      {ticket.id}
                    </span>
                    <PriorityBadge priority={ticket.priority} />
                    <SlaHealthBadge health={ticket.sla.health} />
                    {ticket.escalationTier > 0 && (
                      <Badge tone="rose">
                        <ShieldAlert className="h-3 w-3" /> Tier {ticket.escalationTier}
                      </Badge>
                    )}
                  </div>
                  <p className="truncate text-sm font-medium text-[#F8FAFC]">
                    {ticket.subject}
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    {ticket.clientName} · Assigned to {ticket.assigneeName} · Status: {ticket.status}
                  </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs font-semibold text-[#F8FAFC]">
                    {ticket.sla.phase} SLA
                  </p>
                  <p
                    className={`mt-0.5 text-xs font-medium ${
                      ticket.sla.health === 'Breached'
                        ? 'text-red-400'
                        : ticket.sla.health === 'At Risk'
                        ? 'text-amber-400'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {ticket.sla.remainingLabel}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card
            title="Onboarding Pipeline"
            subtitle="5-stage milestone completion"
            action={
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                Details <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          >
            <div className="space-y-4">
              {clients.map((client) => {
                const progress = computeOnboardingProgress(milestones, client.id);
                const stageMeta = ONBOARDING_STAGES.find((s) => s.stage === client.onboardingStage);
                return (
                  <div key={client.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F8FAFC]">{client.name}</span>
                      <span className="font-mono font-medium text-sky-400">{progress.percent}%</span>
                    </div>
                    <ProgressBar
                      value={progress.percent}
                      tone={progress.blockedCount > 0 ? 'rose' : 'indigo'}
                      size="sm"
                    />
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>Stage {client.onboardingStage}: {stageMeta?.name}</span>
                      <span>
                        {progress.completed}/{progress.total} milestones
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Recent Activity" subtitle="Latest milestone & SLA events">
            <ul className="space-y-3">
              {activity.slice(0, 4).map((item) => (
                <li key={item.id} className="flex gap-3 text-xs">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.tone === 'rose'
                        ? 'bg-red-500'
                        : item.tone === 'blue'
                        ? 'bg-sky-400'
                        : item.tone === 'navy'
                        ? 'bg-indigo-400'
                        : 'bg-slate-400'
                    }`}
                  />
                  <div>
                    <p className="leading-relaxed text-[#F8FAFC]">{item.summary}</p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">{item.actor}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
