import { useMemo, useState } from 'react';
import {
  LifeBuoy,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquareCheck,
  ShieldAlert,
  ArrowRight,
  Search,
  Flame,
  AlertOctagon,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PriorityBadge, SlaHealthBadge, MilestoneStatusBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import { PriorityDistributionChart } from '../../components/charts/DashboardCharts';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../constants/slaRules';
import { TEAM_AGENTS } from '../../data/mockData';

function formatLastUpdated(ticket) {
  const iso = ticket.resolvedAt || ticket.firstRespondedAt || ticket.createdAt;
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function AgentDashboard({
  tickets,
  milestones,
  onUpdateTicket,
  onNavigate,
  onSelectTicket,
}) {
  const { user, permissions } = useAuth();
  const toast = useToast();

  const [scope, setScope] = useState('assigned');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('urgency');
  const [localSearch, setLocalSearch] = useState('');
  const [inspectedId, setInspectedId] = useState(tickets[0]?.id || null);

  const agentId = user?.id || 'usr-agent-1';
  const agentName = user?.name || 'Support Agent';
  const assignedTickets = tickets.filter((t) => t.assigneeId === agentId);
  const scopedBase = scope === 'assigned' ? assignedTickets : tickets;

  const filteredTickets = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    const list = scopedBase.filter((t) => {
      const matchPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
      const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
      const matchSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.clientName.toLowerCase().includes(q);
      return matchPriority && matchStatus && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'priority') return a.priority.localeCompare(b.priority);
      if (sortBy === 'latest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      // urgency: Breached -> At Risk -> On Track -> Paused -> Met, then Priority
      const rank = { Breached: 0, 'At Risk': 1, 'On Track': 2, Paused: 3, Met: 4 };
      const diff = (rank[a.sla.health] ?? 5) - (rank[b.sla.health] ?? 5);
      return diff !== 0 ? diff : a.priority.localeCompare(b.priority);
    });
  }, [scopedBase, priorityFilter, statusFilter, localSearch, sortBy]);

  const activeTicket =
    filteredTickets.find((t) => t.id === inspectedId) || filteredTickets[0] || null;

  const criticalCount = assignedTickets.filter(
    (t) => t.priority === 'P1' && t.status !== 'Resolved' && t.status !== 'Closed'
  ).length;
  const highCount = assignedTickets.filter(
    (t) => t.priority === 'P2' && t.status !== 'Resolved' && t.status !== 'Closed'
  ).length;
  const approachingSla = assignedTickets.filter(
    (t) => t.sla.health === 'At Risk' && t.status !== 'Resolved' && t.status !== 'Closed'
  ).length;
  const breachedCount = assignedTickets.filter(
    (t) => t.sla.health === 'Breached' && t.status !== 'Resolved' && t.status !== 'Closed'
  ).length;
  const resolvedCount = assignedTickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;

  const agentMilestones = milestones.filter(
    (m) => m.ownerRole === 'Support Agent' && m.status !== 'Completed'
  );

  async function handleStatusUpdate(ticket, nextStatus) {
    await onUpdateTicket(ticket.id, {
      status: nextStatus,
      resolvedAt:
        nextStatus === 'Resolved' || nextStatus === 'Closed'
          ? new Date().toISOString()
          : null,
    });
    toast.success('Ticket Status Updated', `${ticket.id} moved to ${nextStatus}.`);
  }

  async function handleFirstResponse(ticket) {
    await onUpdateTicket(ticket.id, {
      firstRespondedAt: new Date().toISOString(),
      status: ticket.status === 'Open' ? 'In Progress' : ticket.status,
    });
    toast.success('First Response Logged', `${ticket.id} SLA clock advanced to Resolution phase.`);
  }

  async function handleEscalate(ticket) {
    await onUpdateTicket(ticket.id, { escalationTier: 2 });
    toast.warning('Escalated to Tier 2', `${ticket.id} flagged for Workspace Admin review.`);
  }

  return (
    <div className="space-y-6">
      {/* Operational Agent Header */}
      <div className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-[#0D1220] via-[#111827] to-[#172033] p-5 sm:p-6 shadow-xl shadow-black/30">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="blue">Support Agent Workspace</Badge>
              <span className="text-xs text-[#94A3B8]">{user?.title}</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-[#F8FAFC]">
              {agentName}&apos;s SLA Triage Desk
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
              Prioritize Critical/High incidents, log first responses before SLA deadlines, and advance ticket resolutions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tickets')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-colors hover:bg-indigo-400"
          >
            Full Triage Queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 6 Operational KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="My Assigned"
          value={assignedTickets.length}
          hint="Total in queue"
          icon={LifeBuoy}
          accent="indigo"
        />
        <StatCard
          label="Critical (P1)"
          value={criticalCount}
          hint="15m first response"
          icon={Flame}
          accent="rose"
        />
        <StatCard
          label="High Priority (P2)"
          value={highCount}
          hint="1h first response"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          label="Approaching SLA"
          value={approachingSla}
          hint="≥75% window elapsed"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Breached"
          value={breachedCount}
          hint="Immediate action"
          icon={AlertOctagon}
          accent="rose"
        />
        <StatCard
          label="Resolved"
          value={resolvedCount}
          hint="Closed in queue"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Operational Ticket Table + Side Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-8"
          title="Live SLA Ticket Queue"
          subtitle="Sort by SLA urgency, filter priorities, and inspect live countdowns"
          action={
            <div className="inline-flex rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0D1220] p-1 text-xs">
              <button
                type="button"
                onClick={() => setScope('assigned')}
                className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                  scope === 'assigned'
                    ? 'bg-indigo-500 text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                My Queue ({assignedTickets.length})
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                  scope === 'all'
                    ? 'bg-indigo-500 text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                All Visible ({tickets.length})
              </button>
            </div>
          }
          noPadding
        >
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col gap-3 border-b border-[rgba(148,163,184,0.12)] bg-[#0D1220]/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by ID, subject, or client..."
                aria-label="Filter agent ticket table"
                className="w-full rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] py-1.5 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="ALL">All Priorities</option>
                {Object.values(TICKET_PRIORITIES).map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} · {p.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] px-2.5 py-1.5">
                <SlidersHorizontal className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                <select
                  aria-label="Sort tickets"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-xs text-[#F8FAFC] focus:outline-none"
                >
                  <option value="urgency">Sort: SLA Urgency</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="latest">Sort: Latest</option>
                </select>
              </div>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No matching tickets"
                description="Clear search or filter controls to inspect other tickets in the queue."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setPriorityFilter('ALL');
                      setStatusFilter('ALL');
                      setLocalSearch('');
                    }}
                    className="rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
                  <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <tr>
                      <th scope="col" className="px-4 py-3">Ticket ID</th>
                      <th scope="col" className="px-4 py-3">Subject &amp; Client</th>
                      <th scope="col" className="px-4 py-3">Priority</th>
                      <th scope="col" className="px-4 py-3">Status</th>
                      <th scope="col" className="px-4 py-3">SLA Countdown</th>
                      <th scope="col" className="px-4 py-3">Assigned Agent</th>
                      <th scope="col" className="px-4 py-3 text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
                    {filteredTickets.map((ticket) => {
                      const isSelected = activeTicket?.id === ticket.id;
                      return (
                        <tr
                          key={ticket.id}
                          onClick={() => setInspectedId(ticket.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-indigo-500/12'
                              : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="px-4 py-3.5 font-mono font-semibold text-sky-400">
                            {ticket.id}
                          </td>
                          <td className="max-w-xs px-4 py-3.5">
                            <p className="truncate font-semibold text-[#F8FAFC]">
                              {ticket.subject}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                              {ticket.clientName}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <PriorityBadge priority={ticket.priority} />
                          </td>
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <select
                              aria-label={`Change status for ${ticket.id}`}
                              value={ticket.status}
                              onChange={(e) => handleStatusUpdate(ticket, e.target.value)}
                              className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2 py-1 text-[11px] font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                            >
                              {TICKET_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <SlaCountdown ticket={ticket} compact />
                          </td>
                          <td className="px-4 py-3.5 text-[#94A3B8]">{ticket.assigneeName}</td>
                          <td className="px-4 py-3.5 text-right font-mono text-[11px] text-[#94A3B8]">
                            {formatLastUpdated(ticket)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-[rgba(148,163,184,0.1)] md:hidden">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => setInspectedId(ticket.id)}
                    className={`space-y-2.5 p-4 text-xs ${
                      activeTicket?.id === ticket.id ? 'bg-indigo-500/10' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-sky-400">{ticket.id}</span>
                        <PriorityBadge priority={ticket.priority} />
                      </div>
                      <SlaCountdown ticket={ticket} compact />
                    </div>
                    <p className="font-semibold text-[#F8FAFC]">{ticket.subject}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>{ticket.clientName} · {ticket.assigneeName}</span>
                      <span>{formatLastUpdated(ticket)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        {/* Ticket Details Panel & Actions */}
        <div className="space-y-6 xl:col-span-4">
          {activeTicket ? (
            <Card
              elevated
              title={`${activeTicket.id} · Ticket Details`}
              subtitle={`${activeTicket.clientName} · ${activeTicket.category}`}
              action={<SlaHealthBadge health={activeTicket.sla.health} />}
            >
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={activeTicket.priority} />
                    <Badge tone="slate">{activeTicket.status}</Badge>
                    {activeTicket.escalationTier > 0 && (
                      <Badge tone="rose">Tier {activeTicket.escalationTier}</Badge>
                    )}
                  </div>
                  <h4 className="mt-2.5 text-sm font-semibold text-[#F8FAFC]">
                    {activeTicket.subject}
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-[#94A3B8]">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Prominent SLA Meter */}
                <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#F8FAFC]">
                      {activeTicket.sla.phase} Window
                    </span>
                    <SlaCountdown ticket={activeTicket} compact />
                  </div>
                  <div className="mt-2.5">
                    <ProgressBar
                      value={activeTicket.sla.elapsedPercent}
                      size="sm"
                      tone={
                        activeTicket.sla.health === 'Breached'
                          ? 'rose'
                          : activeTicket.sla.health === 'At Risk'
                          ? 'amber'
                          : activeTicket.sla.health === 'Met'
                          ? 'emerald'
                          : 'indigo'
                      }
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-[#94A3B8]">
                    {activeTicket.sla.remainingLabel}
                  </p>
                </div>

                {/* Status & Permission-Gated Reassignment */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Status
                    </label>
                    <select
                      aria-label={`Update status for ${activeTicket.id}`}
                      value={activeTicket.status}
                      onChange={(e) => handleStatusUpdate(activeTicket, e.target.value)}
                      className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2.5 py-2 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                    >
                      {TICKET_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Assignee
                    </label>
                    {permissions.canReassignTickets ? (
                      <select
                        value={activeTicket.assigneeId}
                        onChange={(e) => {
                          const agent = TEAM_AGENTS.find((a) => a.id === e.target.value);
                          onUpdateTicket(activeTicket.id, {
                            assigneeId: e.target.value,
                            assigneeName: agent?.name || 'Unassigned',
                          });
                        }}
                        className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2.5 py-2 text-xs text-[#F8FAFC]"
                      >
                        {TEAM_AGENTS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-2.5 py-2 text-xs text-[#94A3B8]">
                        {activeTicket.assigneeName}
                      </p>
                    )}
                  </div>
                </div>

                {permissions.canViewInternalNotes && activeTicket.internalNote && (
                  <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3">
                    <p className="font-semibold text-indigo-200">Internal Triage Note</p>
                    <p className="mt-1 text-[#94A3B8]">{activeTicket.internalNote}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {!activeTicket.firstRespondedAt && (
                    <button
                      type="button"
                      onClick={() => handleFirstResponse(activeTicket)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3 py-2 font-semibold text-white transition-colors hover:bg-indigo-400"
                    >
                      <MessageSquareCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Log First Response
                    </button>
                  )}
                  {activeTicket.escalationTier < 2 &&
                    activeTicket.status !== 'Resolved' &&
                    activeTicket.status !== 'Closed' && (
                      <button
                        type="button"
                        onClick={() => handleEscalate(activeTicket)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 font-semibold text-red-300 transition-colors hover:bg-red-500/20"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        Escalate T2
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTicket(activeTicket.id);
                      onNavigate('tickets');
                    }}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
                  >
                    Open Full View →
                  </button>
                </div>
              </div>
            </Card>
          ) : (
            <Card title="Ticket Details">
              <EmptyState title="Select a ticket" description="Click any row to inspect details." />
            </Card>
          )}

          <PriorityDistributionChart tickets={scopedBase} />

          <Card
            title="Technical Onboarding Tasks"
            subtitle="Open milestones owned by Support Engineering"
            action={
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300"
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
                    className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sky-400">Stage {ms.stage}</span>
                      <MilestoneStatusBadge status={ms.status} />
                    </div>
                    <p className="mt-1.5 font-medium text-[#F8FAFC]">{ms.title}</p>
                    <p className="mt-1 text-[11px] text-[#94A3B8]">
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
