import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  PlusCircle,
  LifeBuoy,
  Calendar,
  TrendingUp,
  Loader2,
  Clock,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import {
  MilestoneStatusBadge,
  PriorityBadge,
  SlaHealthBadge,
} from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import {
  canCompleteMilestone,
  computeOnboardingProgress,
  getClientMilestones,
} from '../../services/onboardingService';
import { ONBOARDING_STAGES, TICKET_PRIORITIES } from '../../constants/slaRules';
import { validateTicketForm } from '../../utils/validators';

export function ClientDashboard({
  clients,
  milestones,
  tickets,
  onUpdateMilestoneStatus,
  onCreateTicket,
  onSelectTicket,
  onNavigate,
}) {
  const { user } = useAuth();
  const toast = useToast();
  const client = clients[0];

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('API & Webhooks');
  const [priority, setPriority] = useState('P3');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [gateNotice, setGateNotice] = useState('');

  if (!client) {
    return (
      <EmptyState
        title="No client organization linked"
        description="Your account is not mapped to an onboarding organization yet."
      />
    );
  }

  const clientMilestones = getClientMilestones(milestones, client.id);
  const progress = computeOnboardingProgress(milestones, client.id);
  const openTickets = tickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const resolvedTickets = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  );
  const nextMilestone = clientMilestones.find((m) => m.status !== 'Completed');
  const pendingClientActions = clientMilestones.filter(
    (m) => m.status !== 'Completed' && (m.requiresClientApproval || m.status === 'Awaiting Client')
  );

  // Scoped recent activity derived exclusively from this client's own milestones & tickets
  const scopedUpdates = [
    ...tickets.map((t) => ({
      id: `t-${t.id}`,
      title: `${t.id}: ${t.subject}`,
      detail: `Status: ${t.status} · Priority: ${TICKET_PRIORITIES[t.priority]?.label || t.priority}`,
      timestamp: t.resolvedAt || t.firstRespondedAt || t.createdAt,
      tone: t.status === 'Resolved' ? 'emerald' : 'sky',
    })),
    ...clientMilestones
      .filter((m) => m.status === 'Completed' || m.status === 'Awaiting Client')
      .map((m) => ({
        id: `m-${m.id}`,
        title: `Stage ${m.stage}: ${m.title}`,
        detail: `${m.status} · Target ${m.dueDate}`,
        timestamp: new Date().toISOString(),
        tone: m.status === 'Completed' ? 'emerald' : 'amber',
      })),
  ].slice(0, 5);

  function handleApproveUat(milestone) {
    setGateNotice('');
    if (!canCompleteMilestone(milestones, milestone)) {
      const msg = `Sequential Gate Rule: Stage ${milestone.stage - 1} milestones must be completed before approving "${milestone.title}".`;
      setGateNotice(msg);
      toast.warning('Gate Blocked', msg);
      return;
    }
    onUpdateMilestoneStatus(milestone.id, 'Completed');
    toast.success('UAT Gate Approved', `"${milestone.title}" marked Completed.`);
  }

  async function handleTicketSubmit(e) {
    e.preventDefault();
    setSubmittedNotice('');
    const check = validateTicketForm({
      clientId: client.id,
      subject,
      priority,
      description,
    });
    setFormErrors(check.errors);
    if (!check.valid) return;

    setSubmitting(true);
    try {
      const created = await onCreateTicket({
        clientId: client.id,
        clientName: client.name,
        subject,
        category,
        priority,
        description,
        createdBy: user?.name || 'Client User',
      });
      setSubject('');
      setDescription('');
      setPriority('P3');
      setFormErrors({});
      const notice = `Ticket ${created.id} submitted (${TICKET_PRIORITIES[priority].label} priority).`;
      setSubmittedNotice(notice);
      toast.success('Support Ticket Submitted', notice);
      setShowCreateModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Personalized Client Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-[#0D1220] via-[#111827] to-[#172033] p-5 sm:p-6 shadow-xl shadow-black/30">
        <div
          className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-sky-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">{client.name}</Badge>
              <Badge tone={client.healthStatus === 'At Risk' ? 'amber' : 'emerald'}>
                Onboarding Stage {client.onboardingStage} / 5
              </Badge>
            </div>
            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
              Welcome back, {user?.name || 'Partner'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              Track milestones toward your <strong className="text-[#F8FAFC]">{client.goLiveTarget}</strong> target go-live, review pending actions, and monitor support SLA commitments.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:bg-indigo-400 active:scale-[0.98]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Create Support Ticket
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Onboarding Progress"
          value={`${progress.percent}%`}
          trend={`${progress.completed}/${progress.total} done`}
          hint={nextMilestone ? `Current: ${nextMilestone.title}` : 'All milestones complete'}
          icon={TrendingUp}
          accent="indigo"
        />
        <StatCard
          label="Target Go-Live"
          value={client.goLiveTarget}
          hint={`CSM: ${client.csmOwner}`}
          icon={Calendar}
          accent="blue"
        />
        <StatCard
          label="Open Support Tickets"
          value={openTickets.length}
          hint={`${pendingClientActions.length} client action${pendingClientActions.length === 1 ? '' : 's'} pending`}
          icon={LifeBuoy}
          accent="amber"
        />
        <StatCard
          label="Resolved Tickets"
          value={resolvedTickets.length}
          hint={`${tickets.length} total organization tickets`}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Visual 5-Stage Progress Timeline (Horizontal on Desktop, Vertical on Mobile) */}
      <Card
        title="Onboarding Progress Timeline"
        subtitle={`Completed, current, and upcoming milestones for ${client.name}`}
        action={
          <span className="font-mono text-xs font-bold text-sky-400">
            {progress.percent}% Complete
          </span>
        }
      >
        <ProgressBar value={progress.percent} tone="indigo" />
        <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-5">
          {ONBOARDING_STAGES.map((stage) => {
            const stageMilestones = clientMilestones.filter((m) => m.stage === stage.stage);
            const allDone =
              stageMilestones.length > 0 &&
              stageMilestones.every((m) => m.status === 'Completed');
            const isCurrent = client.onboardingStage === stage.stage;

            return (
              <div
                key={stage.stage}
                className={`relative rounded-xl border p-3.5 text-xs transition-colors ${
                  allDone
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : isCurrent
                    ? 'border-indigo-500/45 bg-indigo-500/12 ring-1 ring-indigo-500/20'
                    : 'border-[rgba(148,163,184,0.14)] bg-[#0D1220]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#F8FAFC]">
                    Stage {stage.stage}
                  </span>
                  <Badge tone={allDone ? 'emerald' : isCurrent ? 'indigo' : 'slate'}>
                    {allDone ? 'Completed' : isCurrent ? 'Current' : 'Upcoming'}
                  </Badge>
                </div>
                <p className="mt-2 font-semibold text-[#F8FAFC]">{stage.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#94A3B8]">
                  {stageMilestones[0]?.title || stage.gateRule}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Main Split: Milestone Checklist + Recent Activity & SLA Expectations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title="Milestones &amp; Pending Client Actions"
          subtitle="Approve UAT gates assigned to your team to advance toward production go-live"
          noPadding
        >
          {gateNotice && (
            <div className="m-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{gateNotice}</span>
            </div>
          )}
          <div className="divide-y divide-[rgba(148,163,184,0.1)]">
            {clientMilestones.map((ms) => (
              <div
                key={ms.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#172033] px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300 ring-1 ring-white/10">
                      Stage {ms.stage}
                    </span>
                    <MilestoneStatusBadge status={ms.status} />
                    {ms.requiresClientApproval && ms.status !== 'Completed' && (
                      <Badge tone="indigo">Your Approval Required</Badge>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{ms.title}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {ms.notes} · Target {ms.dueDate}
                  </p>
                </div>

                {ms.requiresClientApproval && ms.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => handleApproveUat(ms)}
                    className="shrink-0 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
                  >
                    Approve UAT Gate
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Right Column: SLA Response Expectations + Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          <Card
            title="Support SLA Commitments"
            subtitle="Guaranteed response & resolution windows by ticket priority"
            action={<Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />}
          >
            {submittedNotice && (
              <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
                {submittedNotice}
              </div>
            )}
            <div className="space-y-2.5 text-xs">
              {Object.values(TICKET_PRIORITIES).map((p) => (
                <div
                  key={p.code}
                  className="flex items-center justify-between rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-3.5 py-2.5"
                >
                  <PriorityBadge priority={p.code} />
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    {p.firstResponseMinutes < 60
                      ? `${p.firstResponseMinutes}m`
                      : `${p.firstResponseMinutes / 60}h`}{' '}
                    resp · {p.resolutionMinutes / 60}h res
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Create Support Ticket
            </button>
          </Card>

          <Card
            title="Recent Activity"
            subtitle={`Latest onboarding & support updates for ${client.name}`}
            action={<Activity className="h-4 w-4 text-indigo-400" aria-hidden="true" />}
          >
            {scopedUpdates.length === 0 ? (
              <EmptyState
                title="No recent activity"
                description="Updates on your milestones and tickets will appear here."
              />
            ) : (
              <ul className="space-y-3 text-xs">
                {scopedUpdates.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-xl border border-[rgba(148,163,184,0.1)] bg-[#0D1220] p-3"
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.tone === 'emerald'
                          ? 'bg-emerald-400'
                          : item.tone === 'amber'
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#F8FAFC]">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#94A3B8]">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Client Support Ticket Tracking Table */}
      <Card
        title="My Support Tickets"
        subtitle={`Live status and SLA commitments for ${client.name}`}
        noPadding
      >
        {tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No support tickets yet"
              description="Submit a ticket anytime you need onboarding or technical assistance."
              action={
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  Create Support Ticket
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
              <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Ticket</th>
                  <th scope="col" className="px-5 py-3.5">Priority</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5">SLA Expectation &amp; Timer</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
                {tickets.map((t) => (
                  <tr key={t.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-[11px] font-semibold text-sky-400">{t.id}</p>
                      <p className="font-semibold text-[#F8FAFC]">{t.subject}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <SlaHealthBadge health={t.sla.health} />
                        <span className="text-[#94A3B8]">{t.status}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <SlaCountdown ticket={t} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTicket(t.id);
                          onNavigate('tickets');
                        }}
                        className="font-semibold text-sky-400 hover:text-sky-300"
                      >
                        Track →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create Support Ticket Modal */}
      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Support Ticket"
        subtitle={`Automated SLA routing for ${client.name}`}
      >
        <form onSubmit={handleTicketSubmit} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label htmlFor="client-tkt-subject" className="mb-1.5 block font-semibold text-[#F8FAFC]">
              Subject
            </label>
            <input
              id="client-tkt-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Summarize the issue or blocker..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.subject && (
              <p className="mt-1 font-medium text-red-400">{formErrors.subject}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="client-tkt-priority" className="mb-1.5 block font-semibold text-[#F8FAFC]">
                Priority
              </label>
              <select
                id="client-tkt-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="P4">Low (8h resp / 72h res)</option>
                <option value="P3">Medium (4h resp / 24h res)</option>
                <option value="P2">High (1h resp / 8h res)</option>
                <option value="P1">Critical (15m resp / 4h res)</option>
              </select>
              {formErrors.priority && (
                <p className="mt-1 font-medium text-red-400">{formErrors.priority}</p>
              )}
            </div>

            <div>
              <label htmlFor="client-tkt-category" className="mb-1.5 block font-semibold text-[#F8FAFC]">
                Category
              </label>
              <select
                id="client-tkt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option>API &amp; Webhooks</option>
                <option>Authentication / SSO</option>
                <option>Data Migration</option>
                <option>Configuration</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="client-tkt-desc" className="mb-1.5 block font-semibold text-[#F8FAFC]">
              Impact Description
            </label>
            <textarea
              id="client-tkt-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe business impact and steps to reproduce (min 15 chars)..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.description && (
              <p className="mt-1 font-medium text-red-400">{formErrors.description}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {submitting ? 'Submitting...' : 'Submit Support Ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
