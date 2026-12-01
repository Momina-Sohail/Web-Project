import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, AlertCircle, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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

  function handleStatusChange(milestone, nextStatus) {
    setGateNotice('');
    if (nextStatus === 'Completed' && !canCompleteMilestone(milestones, milestone)) {
      setGateNotice(
        `Sequential Gate Rule: Complete all Stage ${milestone.stage - 1} milestones before completing "${milestone.title}".`
      );
      return;
    }
    onUpdateMilestoneStatus(milestone.id, nextStatus);
  }

  return (
    <div className="space-y-6">
      {/* Client selector */}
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
              className={`rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-blue-600 bg-white ring-2 ring-blue-100'
                  : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">{client.name}</p>
                  <p className="text-xs text-slate-500">
                    {client.tier} · CSM: {client.csmOwner}
                  </p>
                </div>
                <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                  {client.healthStatus}
                </Badge>
              </div>
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Completion</span>
                  <span className="font-semibold text-[#0B1F3A]">{stats.percent}%</span>
                </div>
                <ProgressBar
                  value={stats.percent}
                  tone={stats.blockedCount > 0 ? 'rose' : 'blue'}
                  size="sm"
                />
              </div>
            </button>
          );
        })}
      </div>

      {gateNotice && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{gateNotice}</p>
        </div>
      )}

      {/* Stage Roadmap */}
      <Card
        title={`${activeClient.name} — Onboarding Roadmap`}
        subtitle={`Target Go-Live: ${activeClient.goLiveTarget} · Primary Engineer: ${activeClient.primaryAgentName}`}
        action={
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            {progress.completed} of {progress.total} Milestones Completed
          </div>
        }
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
        <div className="divide-y divide-slate-100">
          {clientMilestones.map((milestone) => {
            const stageInfo = ONBOARDING_STAGES.find((s) => s.stage === milestone.stage);
            const canApprove =
              milestone.requiresClientApproval &&
              permissions.canApproveUatGate &&
              milestone.status !== 'Completed';
            const canEditStatus = permissions.canManageOnboarding;

            return (
              <div
                key={milestone.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 text-[11px] font-semibold text-white">
                      Stage {milestone.stage}
                    </span>
                    <span className="text-xs font-medium text-blue-700">
                      {stageInfo?.name}
                    </span>
                    <MilestoneStatusBadge status={milestone.status} />
                    {milestone.requiresClientApproval && (
                      <Badge tone="blue">Client UAT Gate</Badge>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900">{milestone.title}</h4>
                  <p className="text-xs text-slate-500">{milestone.notes}</p>
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                    <span>Owner: {milestone.assignee} ({milestone.ownerRole})</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Due {milestone.dueDate}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {canApprove && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(milestone, 'Completed')}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Approve UAT Gate
                    </button>
                  )}

                  {canEditStatus ? (
                    <select
                      aria-label={`Status for ${milestone.title}`}
                      value={milestone.status}
                      onChange={(e) => handleStatusChange(milestone, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
                    >
                      {MILESTONE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    milestone.status === 'Blocked' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                        <AlertCircle className="h-3.5 w-3.5" /> Action needed
                      </span>
                    )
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
