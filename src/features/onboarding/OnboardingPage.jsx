import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  AlertCircle,
  Calendar,
  Clock,
  CircleDot,
  Circle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { MilestoneStatusBadge } from '../../components/ui/SlaBadges';
import { EmptyState } from '../../components/ui/StateViews';
import { MILESTONE_STATUSES, ONBOARDING_STAGES } from '../../constants/slaRules';
import {
  canCompleteMilestone,
  computeOnboardingProgress,
  getClientMilestones,
} from '../../services/onboardingService';

export function OnboardingPage({
  clients,
  milestones,
  initialClientId,
  onUpdateMilestoneStatus,
}) {
  const { permissions } = useAuth();
  const toast = useToast();
  const [selectedClientId, setSelectedClientId] = useState(
    initialClientId || clients[0]?.id || ''
  );
  const [gateNotice, setGateNotice] = useState('');

  useEffect(() => {
    if (initialClientId) {
      setSelectedClientId(initialClientId);
    }
  }, [initialClientId]);

  const activeClient =
    clients.find((c) => c.id === selectedClientId) || clients[0];

  if (!activeClient) {
    return (
      <EmptyState
        title="No onboarding pipelines available"
        description="Initialize a new client onboarding from the Workspace Admin Dashboard."
      />
    );
  }

  const clientMilestones = getClientMilestones(milestones, activeClient.id);
  const progress = computeOnboardingProgress(milestones, activeClient.id);
  const pendingTasksCount = clientMilestones.filter((m) => m.status !== 'Completed').length;

  async function handleStatusChange(milestone, nextStatus) {
    setGateNotice('');
    if (nextStatus === 'Completed' && !canCompleteMilestone(milestones, milestone)) {
      const msg = `Sequential Gate Rule: Complete all Stage ${milestone.stage - 1} milestones before completing "${milestone.title}".`;
      setGateNotice(msg);
      toast.warning('Sequential Gate Locked', msg);
      return;
    }
    await onUpdateMilestoneStatus(milestone.id, nextStatus);
    toast.success('Milestone Updated', `"${milestone.title}" set to ${nextStatus}.`);
  }

  return (
    <div className="space-y-6">
      {/* Client Selector Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {clients.map((client) => {
          const stats = computeOnboardingProgress(milestones, client.id);
          const isSelected = client.id === activeClient.id;
          return (
            <button
              key={client.id}
              type="button"
              onClick={() => {
                setSelectedClientId(client.id);
                setGateNotice('');
              }}
              className={`cf-card-interactive rounded-2xl border p-4 text-left ${
                isSelected
                  ? 'border-indigo-500/60 bg-[#172033] ring-1 ring-indigo-500/35'
                  : 'border-[rgba(148,163,184,0.14)] bg-[#111827] hover:border-indigo-400/35'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F8FAFC]">{client.name}</p>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {client.tier} · Agent: {client.primaryAgentName}
                  </p>
                </div>
                <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                  {client.healthStatus}
                </Badge>
              </div>
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#94A3B8]">Stage {client.onboardingStage} / 5</span>
                  <span className="font-mono font-semibold text-sky-400">{stats.percent}%</span>
                </div>
                <ProgressBar
                  value={stats.percent}
                  tone={stats.blockedCount > 0 ? 'rose' : 'indigo'}
                  size="sm"
                />
              </div>
            </button>
          );
        })}
      </div>

      {gateNotice && (
        <div
          role="alert"
          className="cf-page-enter flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <p>{gateNotice}</p>
        </div>
      )}

      {/* 5-Stage Visual Timeline (Horizontal on Desktop, Vertical on Mobile) */}
      <Card
        title={`${activeClient.name} — 5-Stage Onboarding Timeline`}
        subtitle={`Target Go-Live: ${activeClient.goLiveTarget} · Primary Engineer: ${activeClient.primaryAgentName} · ${pendingTasksCount} pending task${pendingTasksCount === 1 ? '' : 's'}`}
        action={
          <div className="flex items-center gap-2 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#0D1220] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC]">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>
              {progress.completed} / {progress.total} ({progress.percent}%)
            </span>
          </div>
        }
      >
        <div className="mb-5">
          <ProgressBar
            value={progress.percent}
            tone={progress.blockedCount > 0 ? 'rose' : 'indigo'}
          />
        </div>

        {/* Responsive Timeline: Vertical on <lg, Horizontal 5-Column on lg+ */}
        <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-5">
          {ONBOARDING_STAGES.map((stage, idx) => {
            const stageMilestones = clientMilestones.filter((m) => m.stage === stage.stage);
            const hasBlocked = stageMilestones.some((m) => m.status === 'Blocked');
            const allCompleted =
              stageMilestones.length > 0 &&
              stageMilestones.every((m) => m.status === 'Completed');
            const isActive =
              !allCompleted &&
              (stageMilestones.some(
                (m) => m.status === 'In Progress' || m.status === 'Awaiting Client'
              ) ||
                activeClient.onboardingStage === stage.stage);

            const stageState = hasBlocked
              ? 'blocked'
              : allCompleted
              ? 'completed'
              : isActive
              ? 'active'
              : 'pending';

            const stateStyles = {
              completed: {
                card: 'border-emerald-500/35 bg-emerald-500/10',
                dot: 'bg-emerald-500 text-white ring-4 ring-emerald-500/20',
                badgeTone: 'emerald',
                label: 'Completed',
                Icon: CheckCircle2,
              },
              active: {
                card: 'border-indigo-500/50 bg-indigo-500/12 ring-1 ring-indigo-500/25',
                dot: 'bg-indigo-500 text-white ring-4 ring-indigo-500/25',
                badgeTone: 'indigo',
                label: 'Active',
                Icon: CircleDot,
              },
              blocked: {
                card: 'border-red-500/45 bg-red-500/10',
                dot: 'bg-red-500 text-white ring-4 ring-red-500/20',
                badgeTone: 'rose',
                label: 'Blocked',
                Icon: AlertCircle,
              },
              pending: {
                card: 'border-[rgba(148,163,184,0.14)] bg-[#0D1220]',
                dot: 'bg-[#172033] text-[#94A3B8] ring-1 ring-white/10',
                badgeTone: 'slate',
                label: 'Pending',
                Icon: Circle,
              },
            }[stageState];

            const StateIcon = stateStyles.Icon;

            return (
              <div key={stage.stage} className="relative flex flex-col">
                {/* Desktop horizontal connector */}
                {idx < ONBOARDING_STAGES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`hidden lg:block absolute left-8 right-0 top-4 h-0.5 translate-x-4 ${
                      allCompleted ? 'bg-emerald-500/50' : 'bg-slate-700/70'
                    }`}
                  />
                )}
                <div className="mb-2.5 flex items-center gap-2.5">
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${stateStyles.dot}`}
                  >
                    <StateIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-1 items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#94A3B8]">
                      STAGE {stage.stage}
                    </span>
                    <Badge tone={stateStyles.badgeTone}>{stateStyles.label}</Badge>
                  </div>
                </div>

                <div className={`flex-1 rounded-xl border p-3.5 text-xs ${stateStyles.card}`}>
                  <h4 className="font-semibold text-[#F8FAFC]">{stage.name}</h4>
                  <p className="mt-1 text-[11px] text-sky-300/90">{stage.owner}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#94A3B8]">
                    {stage.gateRule}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Milestone Checklist */}
      <Card
        title="Sequential Milestone Checklist"
        subtitle="Stage N+1 cannot be completed while Stage N has uncompleted milestones"
        noPadding
      >
        {clientMilestones.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No milestones configured"
              description="Add Stage 1–5 milestones to begin tracking this client's onboarding."
            />
          </div>
        ) : (
          <div className="divide-y divide-[rgba(148,163,184,0.1)]">
            {clientMilestones.map((milestone) => {
              const stageInfo = ONBOARDING_STAGES.find((s) => s.stage === milestone.stage);
              const canApprove =
                milestone.requiresClientApproval &&
                permissions.canApproveUatGate &&
                milestone.status !== 'Completed';
              const canEditStatus = permissions.canManageOnboarding;
              const unlocked = canCompleteMilestone(milestones, milestone);

              return (
                <div
                  key={milestone.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#172033] px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 ring-1 ring-white/10">
                        Stage {milestone.stage}
                      </span>
                      <span className="text-xs font-medium text-indigo-300">
                        {stageInfo?.name}
                      </span>
                      <MilestoneStatusBadge status={milestone.status} />
                      {milestone.requiresClientApproval && (
                        <Badge tone="indigo">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          Client UAT Gate
                        </Badge>
                      )}
                      {!unlocked && milestone.status !== 'Completed' && (
                        <Badge tone="slate">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Sequential Gate Locked
                        </Badge>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-[#F8FAFC]">{milestone.title}</h4>
                    <p className="text-xs text-[#94A3B8]">{milestone.notes}</p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#94A3B8]">
                      <span>
                        Owner: <strong className="text-[#F8FAFC]">{milestone.assignee}</strong> ({milestone.ownerRole})
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="h-3 w-3 text-sky-400" aria-hidden="true" /> Due {milestone.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {canApprove && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(milestone, 'Completed')}
                        className="rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
                      >
                        Approve UAT Gate
                      </button>
                    )}

                    {canEditStatus ? (
                      <select
                        aria-label={`Status for ${milestone.title}`}
                        value={milestone.status}
                        onChange={(e) => handleStatusChange(milestone, e.target.value)}
                        className="rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
                      >
                        {MILESTONE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    ) : (
                      milestone.status === 'Blocked' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-400">
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Action needed
                        </span>
                      )
                    )}

                    {milestone.status === 'In Progress' && !canEditStatus && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Active
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
