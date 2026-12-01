import { useState } from 'react';
import {
  Plus,
  ShieldAlert,
  Clock,
  MessageSquareCheck,
  UserCog,
  X,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../../constants/slaRules';
import { TEAM_AGENTS } from '../../data/mockData';
import { validateTicketForm } from '../../utils/validators';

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
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [healthFilter, setHealthFilter] = useState('ALL');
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

  const filteredTickets = tickets.filter((ticket) => {
    const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;
    const matchesHealth = healthFilter === 'ALL' || ticket.sla.health === healthFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ticket.id.toLowerCase().includes(q) ||
      ticket.subject.toLowerCase().includes(q) ||
      ticket.clientName.toLowerCase().includes(q);
    return matchesPriority && matchesHealth && matchesSearch;
  });

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedTicketId) || filteredTickets[0] || null;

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
      await onCreateTicket({
        clientId: targetClient?.id || user?.organizationId,
        clientName: targetClient?.name || user?.organizationName || 'Client Account',
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        description: newDescription.trim(),
        createdBy: user?.name || 'Workspace User',
      });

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
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {onSearchChange && (
            <input
              type="search"
              aria-label="Search tickets"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tickets..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none md:hidden"
            />
          )}
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Priorities (P1–P4)</option>
            {Object.values(TICKET_PRIORITIES).map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} · {p.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by SLA health"
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All SLA States</option>
            <option value="Breached">Breached</option>
            <option value="At Risk">At Risk</option>
            <option value="On Track">On Track</option>
            <option value="Paused">Paused</option>
            <option value="Met">Met</option>
          </select>
        </div>

        {permissions.canCreateTickets && (
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132D52]"
          >
            <Plus className="h-4 w-4" />
            New Support Ticket
          </button>
        )}
      </div>

      {/* Split Triage Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title={`Triage Queue (${filteredTickets.length})`}
          subtitle="Click a ticket to inspect live SLA deadlines & escalation status"
          noPadding
        >
          {filteredTickets.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No tickets match your filters"
                description="Reset priority or SLA health filters to see the full ticket queue."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setPriorityFilter('ALL');
                      setHealthFilter('ALL');
                    }}
                    className="rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => onSelectTicket(ticket.id)}
                    className={`flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 ring-1 ring-inset ring-blue-200'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          {ticket.id}
                        </span>
                        <PriorityBadge priority={ticket.priority} />
                        <SlaHealthBadge health={ticket.sla.health} />
                        {ticket.escalationTier > 0 && (
                          <Badge tone="rose">
                            <ShieldAlert className="h-3 w-3" /> Esc T{ticket.escalationTier}
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        {ticket.status}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#0B1F3A]">{ticket.subject}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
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

        {/* Ticket Inspector */}
        <div className="lg:col-span-5">
          {activeTicket ? (
            <Card
              title={`${activeTicket.id} · ${activeTicket.clientName}`}
              subtitle={`Submitted by ${activeTicket.createdBy} · ${activeTicket.category}`}
              action={<PriorityBadge priority={activeTicket.priority} />}
            >
              <div className="space-y-5">
                <div>
                  <h4 className="text-sm font-semibold text-[#0B1F3A]">
                    {activeTicket.subject}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Live SLA Meter */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A]">
                      <Clock className="h-3.5 w-3.5 text-blue-600" />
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
                          : activeTicket.sla.health === 'Met'
                          ? 'emerald'
                          : 'blue'
                      }
                      size="sm"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{activeTicket.sla.remainingLabel}</span>
                    <span>
                      Target: {activeTicket.sla.policy.firstResponseMinutes}m resp /{' '}
                      {Math.round(activeTicket.sla.policy.resolutionMinutes / 60)}h res
                    </span>
                  </div>
                </div>

                {/* Triage Controls */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Ticket Status
                    </label>
                    {permissions.canTriageTickets ? (
                      <select
                        value={activeTicket.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value;
                          onUpdateTicket(activeTicket.id, {
                            status: nextStatus,
                            resolvedAt:
                              nextStatus === 'Resolved' || nextStatus === 'Closed'
                                ? new Date().toISOString()
                                : null,
                          });
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                      >
                        {TICKET_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
                        {activeTicket.status}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Assigned Engineer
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
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                      >
                        {TEAM_AGENTS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="inline-flex w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
                        <UserCog className="h-3.5 w-3.5 text-slate-400" />
                        {activeTicket.assigneeName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Role-gated Internal Triage Note */}
                {permissions.canViewInternalNotes && (
                  <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs">
                    <p className="font-semibold text-[#0B1F3A]">
                      Internal Triage Note (Hidden from Client)
                    </p>
                    <p className="mt-1 text-slate-700">{activeTicket.internalNote}</p>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {permissions.canTriageTickets && !activeTicket.firstRespondedAt && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTicket(activeTicket.id, {
                          firstRespondedAt: new Date().toISOString(),
                          status:
                            activeTicket.status === 'Open'
                              ? 'In Progress'
                              : activeTicket.status,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <MessageSquareCheck className="h-3.5 w-3.5" />
                      Log First Response
                    </button>
                  )}

                  {permissions.canEscalateTickets && activeTicket.escalationTier < 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTicket(activeTicket.id, {
                          escalationTier: 2,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Escalate to Tier 2
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card title="Ticket Inspector">
              <p className="text-xs text-slate-500">Select a ticket from the queue to inspect.</p>
            </Card>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-[#0B1F3A]">Submit Support Ticket</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} noValidate className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Client Organization</label>
                <select
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {formErrors.clientId && (
                  <p className="mt-1 font-medium text-rose-600">{formErrors.clientId}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Priority Tier</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    {Object.values(TICKET_PRIORITIES).map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.label} ({p.code} · {p.firstResponseMinutes}m resp)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option>API & Webhooks</option>
                    <option>Authentication / SSO</option>
                    <option>Data Migration</option>
                    <option>Infrastructure</option>
                    <option>Configuration</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">Subject</label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Brief summary of the issue or blocker (min 5 chars)..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                {formErrors.subject && (
                  <p className="mt-1 font-medium text-rose-600">{formErrors.subject}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">Impact & Details</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe business impact, affected users, and reproduction steps (min 15 chars)..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                {formErrors.description && (
                  <p className="mt-1 font-medium text-rose-600">{formErrors.description}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submitting ? 'Creating...' : 'Create Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
