import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  PlusCircle,
  LifeBuoy,
  Calendar,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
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
  const client = clients[0];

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
  const nextMilestone = clientMilestones.find((m) => m.status !== 'Completed');

  function handleApproveUat(milestone) {
    setGateNotice('');
    if (!canCompleteMilestone(milestones, milestone)) {
      setGateNotice(
        `Sequential Gate Rule: Stage ${milestone.stage - 1} milestones must be completed before approving "${milestone.title}".`
      );
      return;
    }
    onUpdateMilestoneStatus(milestone.id, 'Completed');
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
      setSubmittedNotice(`Ticket ${created.id} submitted (${TICKET_PRIORITIES[priority].label} priority).`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Client Portal Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl bg-linear-to-r from-[#0B1F3A] to-[#163968] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="rounded-md bg-blue-500/25 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
            Client Portal · {client.name}
          </span>
          <h2 className="mt-2 text-lg font-bold tracking-tight">
            Onboarding Progress &amp; Support Tracking
          </h2>
          <p className="mt-1 text-xs text-blue-100/85">
            Track project milestones toward your {client.goLiveTarget} go-live, sign off on UAT gates, and monitor support SLAs.
          </p>
        </div>
        <Badge tone="blue" className="self-start sm:self-center">
          CSM: {client.csmOwner}
        </Badge>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Project Progress"
          value={`${progress.percent}%`}
          hint={`${progress.completed} of ${progress.total} milestones done`}
          icon={TrendingUp}
          accent="blue"
        />
        <StatCard
          label="Current Stage"
          value={`Stage ${client.onboardingStage} / 5`}
          hint={ONBOARDING_STAGES.find((s) => s.stage === client.onboardingStage)?.name}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Open Support Tickets"
          value={openTickets.length}
          hint={`${tickets.length} total submitted by ${client.name}`}
          icon={LifeBuoy}
          accent="amber"
        />
        <StatCard
          label="Target Go-Live"
          value={client.goLiveTarget}
          hint={nextMilestone ? `Next: ${nextMilestone.title}` : 'All milestones completed'}
          icon={Calendar}
          accent="blue"
        />
      </div>

      {/* Onboarding Progress Bar + 5-Stage Stepper */}
      <Card
        title="Project Progress Roadmap"
        subtitle={`Overall milestone completion for ${client.name}`}
        action={
          <span className="text-xs font-bold text-[#0B1F3A]">
            {progress.percent}% Complete
          </span>
        }
      >
        <ProgressBar value={progress.percent} tone="navy" />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {ONBOARDING_STAGES.map((stage) => {
            const stageMilestones = clientMilestones.filter((m) => m.stage === stage.stage);
            const allDone =
              stageMilestones.length > 0 &&
              stageMilestones.every((m) => m.status === 'Completed');
            const isCurrent = client.onboardingStage === stage.stage;

            return (
              <div
                key={stage.stage}
                className={`rounded-lg border p-3 text-xs ${
                  allDone
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : isCurrent
                    ? 'border-blue-400 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0B1F3A]">Stage {stage.stage}</span>
                  <Badge tone={allDone ? 'emerald' : isCurrent ? 'blue' : 'slate'}>
                    {allDone ? 'Done' : isCurrent ? 'Active' : 'Upcoming'}
                  </Badge>
                </div>
                <p className="mt-1.5 font-medium text-slate-800">{stage.name}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Main Split: Milestone Checklist + Create Ticket Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title="Onboarding Milestone Checklist"
          subtitle="Approve UAT gates assigned to your team to advance toward Go-Live"
          noPadding
        >
          {gateNotice && (
            <div className="m-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{gateNotice}</span>
            </div>
          )}
          <div className="divide-y divide-slate-100">
            {clientMilestones.map((ms) => (
              <div
                key={ms.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#0B1F3A] px-2 py-0.5 text-[10px] font-bold text-white">
                      Stage {ms.stage}
                    </span>
                    <MilestoneStatusBadge status={ms.status} />
                    {ms.requiresClientApproval && <Badge tone="blue">Your Approval Required</Badge>}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{ms.title}</p>
                  <p className="text-xs text-slate-500">
                    {ms.notes} · Due {ms.dueDate}
                  </p>
                </div>

                {ms.requiresClientApproval && ms.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => handleApproveUat(ms)}
                    className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Approve UAT Gate
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Create Support Ticket Form */}
        <Card
          className="lg:col-span-5"
          title="Create Support Ticket"
          subtitle="Select priority (Low, Medium, High, Critical) for automated SLA routing"
          action={<PlusCircle className="h-4 w-4 text-blue-600" aria-hidden="true" />}
        >
          {submittedNotice && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800">
              {submittedNotice}
            </div>
          )}

          <form onSubmit={handleTicketSubmit} noValidate className="space-y-3.5 text-xs">
            <div>
              <label htmlFor="client-tkt-subject" className="mb-1 block font-semibold text-slate-700">
                Subject
              </label>
              <input
                id="client-tkt-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Summarize the issue or blocker..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
              {formErrors.subject && (
                <p className="mt-1 font-medium text-rose-600">{formErrors.subject}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="client-tkt-priority" className="mb-1 block font-semibold text-slate-700">
                  Priority
                </label>
                <select
                  id="client-tkt-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                >
                  <option value="P4">Low (8h resp / 72h res)</option>
                  <option value="P3">Medium (4h resp / 24h res)</option>
                  <option value="P2">High (1h resp / 8h res)</option>
                  <option value="P1">Critical (15m resp / 4h res)</option>
                </select>
                {formErrors.priority && (
                  <p className="mt-1 font-medium text-rose-600">{formErrors.priority}</p>
                )}
              </div>

              <div>
                <label htmlFor="client-tkt-category" className="mb-1 block font-semibold text-slate-700">
                  Category
                </label>
                <select
                  id="client-tkt-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                >
                  <option>API &amp; Webhooks</option>
                  <option>Authentication / SSO</option>
                  <option>Data Migration</option>
                  <option>Configuration</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="client-tkt-desc" className="mb-1 block font-semibold text-slate-700">
                Impact Description
              </label>
              <textarea
                id="client-tkt-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe business impact and steps to reproduce (min 15 chars)..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
              {formErrors.description && (
                <p className="mt-1 font-medium text-rose-600">{formErrors.description}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 font-semibold text-white hover:bg-[#132D52] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting Ticket...
                </>
              ) : (
                'Submit Support Ticket'
              )}
            </button>
          </form>
        </Card>
      </div>

      {/* Client Ticket Tracking Table */}
      <Card
        title="My Support Ticket Tracking"
        subtitle="Live status and SLA commitments for your organization (internal agency notes hidden)"
        noPadding
      >
        {tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No support tickets yet"
              description="Submit a ticket using the form above whenever you need onboarding or technical support."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Ticket</th>
                  <th scope="col" className="px-5 py-3.5">Priority</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5">SLA Countdown</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-[11px] font-semibold text-slate-500">{t.id}</p>
                      <p className="font-semibold text-[#0B1F3A]">{t.subject}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <SlaHealthBadge health={t.sla.health} />
                        <span className="text-slate-600">{t.status}</span>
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
                        className="font-semibold text-blue-600 hover:text-blue-700"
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
    </div>
  );
}
