import { useMemo, useState } from 'react';
import {
  Plus,
  ShieldAlert,
  Clock,
  MessageSquareCheck,
  UserCog,
  Loader2,
  Search,
  Building2,
  History,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../constants/slaRules';
import { TEAM_AGENTS } from '../../data/mockData';
import { validateTicketForm } from '../../utils/validators';

function formatTimestamp(msOrIso) {
  if (!msOrIso) return '—';
  const d = new Date(msOrIso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TicketsPage({
  tickets,
  clients,
  selectedTicketId,
  onSelectTicket,
  onUpdateTicket,
  onCreateTicket,
  searchQuery,
  onSearchChange,
}) {
  const { user, permissions } = useAuth();
  const toast = useToast();

  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [healthFilter, setHealthFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('urgency');
  const [showNewModal, setShowNewModal] = useState(false);

  const [newSubject, setNewSubject] = useState('');
  const [newClientId, setNewClientId] = useState(
    clients[0]?.id || user?.organizationId || 'cli-northstar'
  );
  const [newPriority, setNewPriority] = useState('P2');
  const [newCategory, setNewCategory] = useState('API & Webhooks');
  const [newDescription, setNewDescription] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tickets.filter((ticket) => {
      const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;
      const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
      const matchesHealth = healthFilter === 'ALL' || ticket.sla.health === healthFilter;
      const matchesSearch =
        !q ||
        ticket.id.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.clientName.toLowerCase().includes(q) ||
        ticket.assigneeName.toLowerCase().includes(q);
      return matchesPriority && matchesStatus && matchesHealth && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'priority') return a.priority.localeCompare(b.priority);
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      const rank = { Breached: 0, 'At Risk': 1, 'On Track': 2, Paused: 3, Met: 4 };
      const diff = (rank[a.sla.health] ?? 5) - (rank[b.sla.health] ?? 5);
      return diff !== 0 ? diff : a.priority.localeCompare(b.priority);
    });
  }, [tickets, priorityFilter, statusFilter, healthFilter, searchQuery, sortBy]);

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedTicketId) || filteredTickets[0] || null;

  const activeClient = activeTicket
    ? clients.find((c) => c.id === activeTicket.clientId)
    : null;

  const activityHistory = useMemo(() => {
    if (!activeTicket) return [];
    const events = [
      {
        id: 'created',
        label: `Ticket created by ${activeTicket.createdBy}`,
        time: formatTimestamp(activeTicket.createdAt),
        tone: 'bg-sky-400',
      },
    ];
    if (activeTicket.firstRespondedAt) {
      events.push({
        id: 'first-resp',
        label: `First response logged by ${activeTicket.assigneeName}`,
        time: formatTimestamp(activeTicket.firstRespondedAt),
        tone: 'bg-indigo-400',
      });
    }
    if (activeTicket.escalationTier > 0) {
      events.push({
        id: 'esc',
        label: `Escalated to Tier ${activeTicket.escalationTier}`,
        time: 'SLA Policy Trigger',
        tone: 'bg-red-400',
      });
    }
    if (activeTicket.resolvedAt) {
      events.push({
        id: 'resolved',
        label: `Marked ${activeTicket.status}`,
        time: formatTimestamp(activeTicket.resolvedAt),
        tone: 'bg-emerald-400',
      });
    }
    return events;
  }, [activeTicket]);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    const check = validateTicketForm({
      clientId: newClientId,
      subject: newSubject,
      priority: newPriority,
      description: newDescription,
    });
    setFormErrors(check.errors);
    if (!check.valid) return;

    const targetClient =
      clients.find((c) => c.id === newClientId) || clients[0];

    setSubmitting(true);
    try {
      const created = await onCreateTicket({
        clientId: targetClient?.id || user?.organizationId,
        clientName: targetClient?.name || user?.organizationName || 'Client Account',
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        description: newDescription.trim(),
        createdBy: user?.name || 'Workspace User',
      });

      toast.success(
        `Ticket ${created.id} Created`,
        `Assigned ${created.priority} SLA targets for ${created.clientName}.`
      );
      setNewSubject('');
      setNewDescription('');
      setFormErrors({});
      setShowNewModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter & Action Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {onSearchChange && (
            <div className="relative w-full sm:w-56 md:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                aria-label="Search tickets"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tickets..."
                className="w-full rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] py-1.5 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Priorities (P1–P4)</option>
            {Object.values(TICKET_PRIORITIES).map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} · {p.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by ticket status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by SLA health"
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All SLA States</option>
            <option value="Breached">Breached</option>
            <option value="At Risk">At Risk</option>
            <option value="On Track">On Track</option>
            <option value="Paused">Paused</option>
            <option value="Met">Met</option>
          </select>

          <select
            aria-label="Sort tickets"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="urgency">Sort: SLA Urgency</option>
            <option value="priority">Sort: Priority</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>

        {permissions.canCreateTickets && (
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Support Ticket
          </button>
        )}
      </div>

      {/* Split Triage Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title={`Triage Queue (${filteredTickets.length})`}
          subtitle="Select a ticket to inspect SLA deadlines, client context, and escalation history"
          noPadding
        >
          {filteredTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No tickets match your filters"
                description="Reset priority, status, or SLA health filters to see the full ticket queue."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setPriorityFilter('ALL');
                      setStatusFilter('ALL');
                      setHealthFilter('ALL');
                      onSearchChange?.('');
                    }}
                    className="rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-[rgba(148,163,184,0.1)]">
              {filteredTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => onSelectTicket(ticket.id)}
                    className={`flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-500/12 ring-1 ring-inset ring-indigo-500/35'
                        : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-sky-400">
                          {ticket.id}
                        </span>
                        <PriorityBadge priority={ticket.priority} />
                        <SlaHealthBadge health={ticket.sla.health} />
                        {ticket.escalationTier > 0 && (
                          <Badge tone="rose">
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" /> Esc T{ticket.escalationTier}
                          </Badge>
                        )}
                      </div>
                      <Badge tone="slate">{ticket.status}</Badge>
                    </div>

                    <p className="text-sm font-semibold text-[#F8FAFC]">{ticket.subject}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                      <span>
                        {ticket.clientName} · {ticket.category} · Owner: {ticket.assigneeName}
                      </span>
                      <SlaCountdown ticket={ticket} compact />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Ticket Details Inspector */}
        <div className="lg:col-span-5">
          {activeTicket ? (
            <Card
              elevated
              title={`${activeTicket.id} · ${activeTicket.clientName}`}
              subtitle={`Submitted by ${activeTicket.createdBy} · ${activeTicket.category}`}
              action={<PriorityBadge priority={activeTicket.priority} />}
            >
              <div className="space-y-5">
                <div>
                  <h4 className="text-sm font-semibold text-[#F8FAFC]">
                    {activeTicket.subject}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Live SLA Panel */}
                <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                      <Clock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      {activeTicket.sla.phase} SLA
                    </span>
                    <SlaHealthBadge health={activeTicket.sla.health} />
                  </div>
                  <div className="mt-2.5">
                    <ProgressBar
                      value={activeTicket.sla.elapsedPercent}
                      tone={
                        activeTicket.sla.health === 'Breached'
                          ? 'rose'
                          : activeTicket.sla.health === 'At Risk'
                          ? 'amber'
                          : activeTicket.sla.health === 'Met'
                          ? 'emerald'
                          : 'indigo'
                      }
                      size="sm"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94A3B8]">
                    <span className="font-medium text-[#F8FAFC]">
                      {activeTicket.sla.remainingLabel}
                    </span>
                    <span>
                      Target: {activeTicket.sla.policy.firstResponseMinutes}m resp /{' '}
                      {Math.round(activeTicket.sla.policy.resolutionMinutes / 60)}h res
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[rgba(148,163,184,0.1)] pt-2.5 text-[11px]">
                    <div>
                      <span className="text-slate-500">First Resp Due</span>
                      <p className="font-mono text-[#F8FAFC]">
                        {formatTimestamp(activeTicket.sla.firstResponseDeadlineMs)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Resolution Due</span>
                      <p className="font-mono text-[#F8FAFC]">
                        {formatTimestamp(activeTicket.sla.resolutionDeadlineMs)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Triage Controls */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Ticket Status
                    </label>
                    {permissions.canTriageTickets ? (
                      <select
                        value={activeTicket.status}
                        onChange={async (e) => {
                          const nextStatus = e.target.value;
                          await onUpdateTicket(activeTicket.id, {
                            status: nextStatus,
                            resolvedAt:
                              nextStatus === 'Resolved' || nextStatus === 'Closed'
                                ? new Date().toISOString()
                                : null,
                          });
                          toast.success('Status Updated', `${activeTicket.id} → ${nextStatus}`);
                        }}
                        className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2.5 py-2 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                      >
                        {TICKET_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-2.5 py-2 text-xs font-medium text-[#F8FAFC]">
                        {activeTicket.status}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Assigned Engineer
                    </label>
                    {permissions.canReassignTickets ? (
                      <select
                        value={activeTicket.assigneeId}
                        onChange={async (e) => {
                          const agent = TEAM_AGENTS.find((a) => a.id === e.target.value);
                          await onUpdateTicket(activeTicket.id, {
                            assigneeId: e.target.value,
                            assigneeName: agent?.name || 'Unassigned',
                          });
                          toast.info('Assignee Updated', `${activeTicket.id} assigned to ${agent?.name}`);
                        }}
                        className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2.5 py-2 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                      >
                        {TEAM_AGENTS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="inline-flex w-full items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-2.5 py-2 text-xs font-medium text-[#F8FAFC]">
                        <UserCog className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                        {activeTicket.assigneeName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Client Context */}
                {activeClient && (
                  <div className="flex items-center justify-between rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#F8FAFC]">{activeClient.name}</p>
                        <p className="text-[11px] text-[#94A3B8]">
                          {activeClient.tier} · Stage {activeClient.onboardingStage} · Go-Live {activeClient.goLiveTarget}
                        </p>
                      </div>
                    </div>
                    <Badge tone={activeClient.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                      {activeClient.healthStatus}
                    </Badge>
                  </div>
                )}

                {/* Role-gated Internal Triage Note */}
                {permissions.canViewInternalNotes && (
                  <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3.5 text-xs">
                    <p className="font-semibold text-indigo-200">
                      Internal Triage Note (Hidden from Client)
                    </p>
                    <p className="mt-1 leading-relaxed text-[#94A3B8]">
                      {activeTicket.internalNote}
                    </p>
                  </div>
                )}

                {/* Activity History */}
                <div className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] p-3.5 text-xs">
                  <p className="mb-2.5 flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                    <History className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    Ticket Activity History
                  </p>
                  <ul className="space-y-2">
                    {activityHistory.map((ev) => (
                      <li key={ev.id} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-2 text-[#F8FAFC]">
                          <span className={`h-1.5 w-1.5 rounded-full ${ev.tone}`} />
                          {ev.label}
                        </span>
                        <span className="font-mono text-[#94A3B8]">{ev.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2 border-t border-[rgba(148,163,184,0.12)] pt-3">
                  {permissions.canTriageTickets && !activeTicket.firstRespondedAt && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateTicket(activeTicket.id, {
                          firstRespondedAt: new Date().toISOString(),
                          status:
                            activeTicket.status === 'Open'
                              ? 'In Progress'
                              : activeTicket.status,
                        });
                        toast.success('First Response Logged', `${activeTicket.id} SLA moved to Resolution.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
                    >
                      <MessageSquareCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Log First Response
                    </button>
                  )}

                  {permissions.canEscalateTickets && activeTicket.escalationTier < 2 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateTicket(activeTicket.id, { escalationTier: 2 });
                        toast.warning('Escalated to Tier 2', `${activeTicket.id} flagged for Admin escalation.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      Escalate to Tier 2
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card title="Ticket Inspector">
              <EmptyState title="No ticket selected" description="Select a ticket from the queue to inspect." />
            </Card>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      <Modal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Submit Support Ticket"
        subtitle="Select priority tier to stamp contractual SLA response & resolution targets"
      >
        <form onSubmit={handleCreateSubmit} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Client Organization</label>
            <select
              value={newClientId}
              onChange={(e) => setNewClientId(e.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {formErrors.clientId && (
              <p className="mt-1 font-medium text-red-400">{formErrors.clientId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Priority Tier</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                {Object.values(TICKET_PRIORITIES).map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.label} ({p.code} · {p.firstResponseMinutes}m resp)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option>API &amp; Webhooks</option>
                <option>Authentication / SSO</option>
                <option>Data Migration</option>
                <option>Infrastructure</option>
                <option>Configuration</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Subject</label>
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="Brief summary of the issue or blocker (min 5 chars)..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.subject && (
              <p className="mt-1 font-medium text-red-400">{formErrors.subject}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Impact &amp; Details</label>
            <textarea
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Describe business impact, affected users, and reproduction steps (min 15 chars)..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.description && (
              <p className="mt-1 font-medium text-red-400">{formErrors.description}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {submitting ? 'Creating...' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
