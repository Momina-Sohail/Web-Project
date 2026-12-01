import { useState } from 'react';
import {
  Building2,
  Layers,
  LifeBuoy,
  AlertOctagon,
  Plus,
  Users,
  ShieldAlert,
  ArrowRight,
  X,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import {
  OnboardingStageChart,
  PriorityDistributionChart,
  SlaHealthDonutChart,
} from '../../components/charts/DashboardCharts';
import { computeOnboardingProgress } from '../../services/onboardingService';
import { computeTicketMetrics } from '../../services/ticketService';
import { validateClientForm } from '../../utils/validators';
import { TEAM_AGENTS } from '../../data/mockData';

export function AdminDashboard({
  clients,
  milestones,
  tickets,
  onNavigate,
  onSelectTicket,
  onReassignClientAgent,
  onAddClient,
}) {
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientName, setClientName] = useState('');
  const [industry, setIndustry] = useState('');
  const [tier, setTier] = useState('Enterprise');
  const [goLiveTarget, setGoLiveTarget] = useState('');
  const [primaryAgentId, setPrimaryAgentId] = useState(TEAM_AGENTS[0].id);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const metrics = computeTicketMetrics(tickets);
  const activeOnboardings = clients.filter((c) => c.onboardingStage <= 5).length;
  const breachAlerts = tickets.filter(
    (t) =>
      t.status !== 'Resolved' &&
      t.status !== 'Closed' &&
      (t.sla.health === 'Breached' || t.sla.health === 'At Risk')
  );

  async function handleCreateClient(e) {
    e.preventDefault();
    const check = validateClientForm({ name: clientName, industry, tier, goLiveTarget });
    setFormErrors(check.errors);
    if (!check.valid) return;

    const agent = TEAM_AGENTS.find((a) => a.id === primaryAgentId);
    setSubmitting(true);
    try {
      await onAddClient({
        name: clientName,
        industry,
        tier,
        goLiveTarget,
        primaryAgentId,
        primaryAgentName: agent?.name || 'Marcus Chen',
      });
      setClientName('');
      setIndustry('');
      setGoLiveTarget('');
      setShowAddClient(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl bg-linear-to-r from-[#0B1F3A] to-[#163968] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="rounded-md bg-blue-500/25 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-100">
            Workspace Admin Dashboard
          </span>
          <h2 className="mt-2 text-lg font-bold tracking-tight">
            Agency Operations, Client Onboarding &amp; SLA Governance
          </h2>
          <p className="mt-1 text-xs text-blue-100/85">
            Monitor total B2B accounts, active onboarding pipelines, breach escalations, and support engineer workload.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddClient(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Onboarding Client
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tickets')}
            className="rounded-lg bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/20"
          >
            Open Triage Queue
          </button>
        </div>
      </div>

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Clients"
          value={clients.length}
          hint={`${clients.filter((c) => c.tier === 'Enterprise').length} Enterprise · ${clients.filter((c) => c.tier === 'Growth').length} Growth`}
          icon={Building2}
          accent="blue"
        />
        <StatCard
          label="Active Onboarding Projects"
          value={activeOnboardings}
          hint="Across 5-stage delivery gates"
          icon={Layers}
          accent="emerald"
        />
        <StatCard
          label="Open Support Tickets"
          value={metrics.openCount}
          hint={`${metrics.complianceRate}% overall SLA compliance`}
          icon={LifeBuoy}
          accent="amber"
        />
        <StatCard
          label="SLA Breach Alerts"
          value={breachAlerts.length}
          hint={`${metrics.breached} breached · ${metrics.atRisk} at risk`}
          icon={AlertOctagon}
          accent="rose"
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SlaHealthDonutChart tickets={tickets} />
        <PriorityDistributionChart tickets={tickets} />
        <OnboardingStageChart clients={clients} />
      </div>

      {/* SLA Breach Alerts + Agent Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title="SLA Breach &amp; At-Risk Alerts"
          subtitle="Tickets requiring Workspace Admin escalation oversight"
          action={
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage Queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          }
          noPadding
        >
          {breachAlerts.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Zero SLA breach alerts"
                description="All active tickets are currently within their First Response and Resolution SLA targets."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {breachAlerts.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => {
                    onSelectTicket(ticket.id);
                    onNavigate('tickets');
                  }}
                  className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-4 hover:bg-rose-50/40 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {ticket.id}
                      </span>
                      <PriorityBadge priority={ticket.priority} />
                      <SlaHealthBadge health={ticket.sla.health} />
                      {ticket.escalationTier > 0 && (
                        <Badge tone="rose">
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" /> Tier {ticket.escalationTier}
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-sm font-semibold text-[#0B1F3A]">
                      {ticket.subject}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ticket.clientName} · Owner: {ticket.assigneeName}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <SlaCountdown ticket={ticket} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Agent Capacity & Workload */}
        <Card
          className="lg:col-span-5"
          title="Support Agent Workload"
          subtitle="Live ticket assignment &amp; breach exposure per engineer"
          action={<Users className="h-4 w-4 text-blue-600" aria-hidden="true" />}
        >
          <div className="space-y-3">
            {TEAM_AGENTS.map((agent) => {
              const assignedTickets = tickets.filter(
                (t) =>
                  t.assigneeId === agent.id &&
                  t.status !== 'Resolved' &&
                  t.status !== 'Closed'
              );
              const breached = assignedTickets.filter(
                (t) => t.sla.health === 'Breached'
              ).length;
              const ownedClients = clients.filter(
                (c) => c.primaryAgentId === agent.id
              ).length;

              return (
                <div
                  key={agent.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#0B1F3A]">{agent.name}</p>
                      <p className="text-[11px] text-slate-500">{agent.specialty}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="blue">{assignedTickets.length} Open</Badge>
                      {breached > 0 && <Badge tone="rose">{breached} Breached</Badge>}
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-600">
                    Primary Onboarding Engineer for <strong>{ownedClients}</strong> client account{ownedClients === 1 ? '' : 's'}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Client & Agent Management Table */}
      <Card
        title="Client &amp; Agent Management"
        subtitle="Assign primary engineers and monitor client onboarding completion"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5">Client</th>
                <th scope="col" className="px-5 py-3.5">Onboarding Progress</th>
                <th scope="col" className="px-5 py-3.5">Go-Live Target</th>
                <th scope="col" className="px-5 py-3.5">Assigned Agent</th>
                <th scope="col" className="px-5 py-3.5">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {clients.map((client) => {
                const progress = computeOnboardingProgress(milestones, client.id);
                return (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0B1F3A]">{client.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {client.industry} · {client.tier}
                      </p>
                    </td>
                    <td className="w-56 px-5 py-3.5">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Stage {client.onboardingStage}</span>
                          <span className="font-semibold text-blue-700">{progress.percent}%</span>
                        </div>
                        <ProgressBar value={progress.percent} size="sm" tone="navy" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{client.goLiveTarget}</td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Assign agent for ${client.name}`}
                        value={client.primaryAgentId}
                        onChange={(e) => onReassignClientAgent(client.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                      >
                        {TEAM_AGENTS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                        {client.healthStatus}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add New Client Modal */}
      {showAddClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-[#0B1F3A]">
                Initialize Client Onboarding (Demo)
              </h3>
              <button
                type="button"
                onClick={() => setShowAddClient(false)}
                aria-label="Close modal"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateClient} noValidate className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Organization Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Horizon Cloud Corp"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                />
                {formErrors.name && (
                  <p className="mt-1 text-rose-600">{formErrors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Industry</label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. FinTech"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  />
                  {formErrors.industry && (
                    <p className="mt-1 text-rose-600">{formErrors.industry}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Plan Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Enterprise">Enterprise</option>
                    <option value="Growth">Growth</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Target Go-Live</label>
                  <input
                    type="date"
                    value={goLiveTarget}
                    onChange={(e) => setGoLiveTarget(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  />
                  {formErrors.goLiveTarget && (
                    <p className="mt-1 text-rose-600">{formErrors.goLiveTarget}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Assigned Engineer</label>
                  <select
                    value={primaryAgentId}
                    onChange={(e) => setPrimaryAgentId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
                  >
                    {TEAM_AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddClient(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? 'Creating...' : 'Create Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
