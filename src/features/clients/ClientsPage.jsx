import { Building2, ArrowUpRight } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { computeOnboardingProgress } from '../../services/onboardingService';
import { ONBOARDING_STAGES } from '../../constants/slaRules';

export function ClientsPage({ clients, milestones, tickets, onNavigateOnboarding }) {
  return (
    <div className="space-y-6">
      <Card
        title="B2B Client Directory"
        subtitle="Active accounts, onboarding stages, SLA exposure, and assigned owners"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Organization</th>
                <th className="px-5 py-3.5">Tier / ARR</th>
                <th className="px-5 py-3.5">Onboarding Stage</th>
                <th className="px-5 py-3.5">Open Tickets</th>
                <th className="px-5 py-3.5">Assigned Team</th>
                <th className="px-5 py-3.5">Account Health</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {clients.map((client) => {
                const progress = computeOnboardingProgress(milestones, client.id);
                const stageName = ONBOARDING_STAGES.find(
                  (s) => s.stage === client.onboardingStage
                )?.name;
                const openTickets = tickets.filter(
                  (t) =>
                    t.clientId === client.id &&
                    t.status !== 'Resolved' &&
                    t.status !== 'Closed'
                );
                const breachedCount = openTickets.filter(
                  (t) => t.sla.health === 'Breached'
                ).length;

                return (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0B1F3A]">{client.name}</p>
                          <p className="text-[11px] text-slate-500">{client.industry}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{client.tier}</p>
                      <p className="text-[11px] text-slate-500">{client.contractValue}</p>
                    </td>
                    <td className="w-56 px-5 py-4">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-medium text-slate-700">
                            S{client.onboardingStage}: {stageName}
                          </span>
                          <span className="font-semibold text-blue-700">{progress.percent}%</span>
                        </div>
                        <ProgressBar value={progress.percent} size="sm" tone="navy" />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-900">{openTickets.length}</span>
                      {breachedCount > 0 && (
                        <span className="ml-2 text-[11px] font-semibold text-rose-600">
                          ({breachedCount} breached)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{client.primaryAgentName}</p>
                      <p className="text-[11px] text-slate-500">CSM: {client.csmOwner}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                        {client.healthStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={onNavigateOnboarding}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-blue-50"
                      >
                        Pipeline <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
