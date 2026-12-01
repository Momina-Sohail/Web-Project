import { useState } from 'react';
import {
  LifeBuoy,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquareCheck,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { PriorityBadge, SlaHealthBadge, MilestoneStatusBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import { PriorityDistributionChart } from '../../components/charts/DashboardCharts';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../constants/slaRules';

export function AgentDashboard({
  tickets,
  milestones,
  onUpdateTicket,
  onNavigate,
  onSelectTicket,
}) {
  const { user } = useAuth();
  const [scope, setScope] = useState('assigned');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const agentId = user?.id || 'usr-agent-1';
  const agentName = user?.name || 'Support Agent';
  const assignedTickets = tickets.filter((t) => t.assigneeId === agentId);
  const scopedBase = scope === 'assigned' ? assignedTickets : tickets;

  const filteredTickets = scopedBase.filter(
    (t) => priorityFilter === 'ALL' || t.priority === priorityFilter
  );

  const openAssigned = assignedTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const criticalOrHigh = openAssigned.filter(
    (t) => t.priority === 'P1' || t.priority === 'P2'
  ).length;
  const atRiskOrBreached = openAssigned.filter(
    (t) => t.sla.health === 'At Risk' || t.sla.health === 'Breached'
  ).length;
  const respondedCount = assignedTickets.filter((t) => Boolean(t.firstRespondedAt)).length;

  const agentMilestones = milestones.filter(
    (m) => m.ownerRole === 'Support Agent' && m.status !== 'Completed'
  );

  return (
    <div className="space-y-6">
      {/* Agent Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl bg-linear-to-r from-[#0B1F3A] to-[#132D52] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="rounded-md bg-blue-500/25 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
            Support Agent Workspace
          </span>
          <h2 className="mt-2 text-lg font-bold tracking-tight">
            {agentName}&apos;s Triage &amp; SLA Countdown Queue
          </h2>
          <p className="mt-1 text-xs text-blue-100/85">
            Prioritize Critical/High incidents, log first responses before SLA deadlines, and manage ticket status transitions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('tickets')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-400"
        >
          Full Triage Inspector <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My Assigned Open"
          value={openAssigned.length}
          hint={`${assignedTickets.length} total assigned to ${agentName}`}
          icon={LifeBuoy}
          accent="blue"
        />
        <StatCard
          label="Critical &amp; High"
          value={criticalOrHigh}
          hint="P1 (15m resp) &amp; P2 (1h resp)"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          label="SLA At Risk / Breached"
          value={atRiskOrBreached}
          hint="Immediate triage response needed"
          icon={Clock}
          accent="rose"
        />
        <StatCard
          label="First Responses Logged"
          value={`${respondedCount}/${assignedTickets.length}`}
          hint="Tracks initial client acknowledgment"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Priority Category Filter + Queue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-8"
          title="Assigned Ticket Triage &amp; Status Management"
          subtitle="Live SLA countdown indicators update every second"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScope('assigned')}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    scope === 'assigned'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Queue ({assignedTickets.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    scope === 'all'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Tickets ({tickets.length})
                </button>
              </div>
            </div>
          }
          noPadding
        >
          {/* Priority Category Pills */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            {['ALL', 'P1', 'P2', 'P3', 'P4'].map((code) => {
              const label =
                code === 'ALL'
                  ? 'All Priorities'
                  : `${code} · ${TICKET_PRIORITIES[code].label}`;
              const active = priorityFilter === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setPriorityFilter(code)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No tickets in this priority category"
                description="Switch to All Priorities or All Tickets to inspect other client requests."
                action={
                  <button
                    type="button"
                    onClick={() => setPriorityFilter('ALL')}
                    className="rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Show All Priorities
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTickets.map((ticket) => (
                <div key={ticket.id} className="space-y-3 px-5 py-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {ticket.id}
                      </span>
                      <PriorityBadge priority={ticket.priority} />
                      <SlaHealthBadge health={ticket.sla.health} />
                      <SlaCountdown ticket={ticket} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTicket(ticket.id);
                        onNavigate('tickets');
                      }}
                      className="text-left text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Inspect Details →
                    </button>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#0B1F3A]">{ticket.subject}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {ticket.clientName} · {ticket.category} · Assignee: {ticket.assigneeName}
                    </p>
                  </div>

                  {/* Quick Status Management Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      aria-label={`Change status for ${ticket.id}`}
                      value={ticket.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value;
                        onUpdateTicket(ticket.id, {
                          status: nextStatus,
                          resolvedAt:
                            nextStatus === 'Resolved' || nextStatus === 'Closed'
                              ? new Date().toISOString()
                              : null,
                        });
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                    >
                      {TICKET_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    {!ticket.firstRespondedAt && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTicket(ticket.id, {
                            firstRespondedAt: new Date().toISOString(),
                            status: ticket.status === 'Open' ? 'In Progress' : ticket.status,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <MessageSquareCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Log First Response
                      </button>
                    )}

                    {ticket.escalationTier < 2 &&
                      ticket.status !== 'Resolved' &&
                      ticket.status !== 'Closed' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTicket(ticket.id, { escalationTier: 2 })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                          Escalate T2
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right Column: Priority Chart & Technical Onboarding Tasks */}
        <div className="space-y-6 lg:col-span-4">
          <PriorityDistributionChart tickets={scopedBase} />

          <Card
            title="Technical Onboarding Tasks"
            subtitle="Open milestones owned by Support Engineering"
            action={
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Open →
              </button>
            }
          >
            {agentMilestones.length === 0 ? (
              <EmptyState
                title="All technical tasks completed"
                description="No pending or blocked technical onboarding milestones."
              />
            ) : (
              <ul className="space-y-3">
                {agentMilestones.map((ms) => (
                  <li
                    key={ms.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B1F3A]">Stage {ms.stage}</span>
                      <MilestoneStatusBadge status={ms.status} />
                    </div>
                    <p className="mt-1 font-medium text-slate-800">{ms.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Assignee: {ms.assignee} · Due {ms.dueDate}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
