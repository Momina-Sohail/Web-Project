import { BarChart3, CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import {
  ClientHealthChart,
  OnboardingStageChart,
  PriorityDistributionChart,
  SlaHealthDonutChart,
  TicketVolumeTimelineChart,
} from '../../components/charts/DashboardCharts';
import { computeOnboardingProgress } from '../../services/onboardingService';
import { computeTicketMetrics } from '../../services/ticketService';
import { TEAM_AGENTS } from '../../data/mockData';

export function ReportsPage({ clients, milestones, tickets }) {
  const metrics = computeTicketMetrics(tickets);
  const completedMilestones = milestones.filter((m) => m.status === 'Completed').length;
  const milestoneCompletionRate =
    milestones.length === 0 ? 0 : Math.round((completedMilestones / milestones.length) * 100);
  const resolvedTickets = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="SLA Compliance Rate"
          value={`${metrics.complianceRate}%`}
          hint="Non-breached / total evaluated"
          icon={ShieldCheck}
          accent="indigo"
        />
        <StatCard
          label="Milestone Completion"
          value={`${milestoneCompletionRate}%`}
          hint={`${completedMilestones} of ${milestones.length} milestones done`}
          icon={Layers}
          accent="blue"
        />
        <StatCard
          label="Resolved Tickets"
          value={resolvedTickets}
          hint={`${metrics.openCount} currently open`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Portfolio Accounts"
          value={clients.length}
          hint={`${clients.filter((c) => c.healthStatus === 'Healthy').length} healthy accounts`}
          icon={BarChart3}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SlaHealthDonutChart tickets={tickets} />
        <PriorityDistributionChart tickets={tickets} />
        <OnboardingStageChart clients={clients} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TicketVolumeTimelineChart tickets={tickets} />
        </div>
        <div className="lg:col-span-5">
          <ClientHealthChart clients={clients} />
        </div>
      </div>

      <Card
        title="Engineer &amp; Client Delivery Summary"
        subtitle="Computed directly from current workspace accounts, milestones, and tickets"
        action={<Users className="h-4 w-4 text-sky-400" aria-hidden="true" />}
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
            <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3.5">Engineer</th>
                <th className="px-5 py-3.5">Owned Clients</th>
                <th className="px-5 py-3.5">Assigned Tickets</th>
                <th className="px-5 py-3.5">Breached Exposure</th>
                <th className="px-5 py-3.5">Avg Onboarding Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
              {TEAM_AGENTS.map((agent) => {
                const owned = clients.filter((c) => c.primaryAgentId === agent.id);
                const assigned = tickets.filter((t) => t.assigneeId === agent.id);
                const breached = assigned.filter((t) => t.sla.health === 'Breached').length;
                const avgProg =
                  owned.length === 0
                    ? 0
                    : Math.round(
                        owned.reduce(
                          (acc, c) => acc + computeOnboardingProgress(milestones, c.id).percent,
                          0
                        ) / owned.length
                      );

                return (
                  <tr key={agent.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#F8FAFC]">{agent.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">{agent.specialty}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#F8FAFC]">{owned.length}</td>
                    <td className="px-5 py-3.5 font-mono text-[#F8FAFC]">{assigned.length}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={breached > 0 ? 'rose' : 'emerald'}>
                        {breached} Breached
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-sky-400">{avgProg}%</td>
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
