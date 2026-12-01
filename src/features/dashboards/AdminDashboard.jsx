import { useState } from 'react';
import {
  Building2,
  Layers,
  LifeBuoy,
  AlertOctagon,
  Clock,
  HeartPulse,
  Plus,
  Users,
  ShieldAlert,
  ArrowRight,
  UserCog,
  TicketPlus,
  Activity,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { SlaCountdown } from '../../components/ui/SlaCountdown';
import { EmptyState } from '../../components/ui/StateViews';
import {
  ClientHealthChart,
  OnboardingStageChart,
  PriorityDistributionChart,
  SlaHealthDonutChart,
  TicketVolumeTimelineChart,
} from '../../components/charts/DashboardCharts';
import { computeOnboardingProgress } from '../../services/onboardingService';
import { computeTicketMetrics } from '../../services/ticketService';
import { validateClientForm, validateTicketForm } from '../../utils/validators';
import { TICKET_PRIORITIES } from '../../constants/slaRules';
import { TEAM_AGENTS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

function formatRelativeTime(iso) {
  const diffMins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const hrs = Math.floor(diffMins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function AdminDashboard({
  clients,
  milestones,
  tickets,
  activity = [],
  onNavigate,
  onSelectTicket,
  onReassignClientAgent,
  onAddClient,
  onCreateTicket,
}) {
  const { user } = useAuth();
  const toast = useToast();

  // Add Client / Create Onboarding modal state
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientName, setClientName] = useState('');
  const [industry, setIndustry] = useState('');
  const [tier, setTier] = useState('Enterprise');
  const [goLiveTarget, setGoLiveTarget] = useState('');
  const [primaryAgentId, setPrimaryAgentId] = useState(TEAM_AGENTS[0].id);
  const [formErrors, setFormErrors] = useState({});
  const [submittingClient, setSubmittingClient] = useState(false);

  // Quick Create Ticket modal state
  const [showCreateTicket, setShowCreateTicket] = useState(false);
  const [tktClientId, setTktClientId] = useState(clients[0]?.id || '');
  const [tktPriority, setTktPriority] = useState('P2');
  const [tktCategory, setTktCategory] = useState('API & Webhooks');
  const [tktSubject, setTktSubject] = useState('');
  const [tktDescription, setTktDescription] = useState('');
  const [tktErrors, setTktErrors] = useState({});
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Quick Assign Agent modal state
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignClientId, setAssignClientId] = useState(clients[0]?.id || '');
  const [assignAgentId, setAssignAgentId] = useState(TEAM_AGENTS[0].id);

  const metrics = computeTicketMetrics(tickets);
  const activeOnboardings = clients.filter((c) => c.onboardingStage <= 5).length;
  const healthyClients = clients.filter((c) => c.healthStatus === 'Healthy').length;
  const atRiskClients = clients.filter((c) => c.healthStatus === 'At Risk').length;
  const clientHealthPct = clients.length === 0 ? 100 : Math.round((healthyClients / clients.length) * 100);

  const breachAlerts = tickets
    .filter(
      (t) =>
        t.status !== 'Resolved' &&
        t.status !== 'Closed' &&
        (t.sla.health === 'Breached' || t.sla.health === 'At Risk')
    )
    .sort((a, b) => (a.sla.health === 'Breached' ? -1 : 1));

  const upcomingDeadlines = tickets
    .filter((t) => t.status !== 'Resolved' && t.status !== 'Closed')
    .sort((a, b) => a.sla.resolutionDeadlineMs - b.sla.resolutionDeadlineMs)
    .slice(0, 4);

  const recentTickets = [...tickets]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  async function handleCreateClient(e) {
    e.preventDefault();
    const check = validateClientForm({ name: clientName, industry, tier, goLiveTarget });
    setFormErrors(check.errors);
    if (!check.valid) return;

    const agent = TEAM_AGENTS.find((a) => a.id === primaryAgentId);
    setSubmittingClient(true);
    try {
      const created = await onAddClient({
        name: clientName,
        industry,
        tier,
        goLiveTarget,
        primaryAgentId,
        primaryAgentName: agent?.name || 'Marcus Chen',
      });
      toast.success('Client Onboarding Created', `${created.name} initialized at Stage 1.`);
      setClientName('');
      setIndustry('');
      setGoLiveTarget('');
      setFormErrors({});
      setShowAddClient(false);
    } finally {
      setSubmittingClient(false);
    }
  }

  async function handleCreateTicketSubmit(e) {
    e.preventDefault();
    const targetClientId = tktClientId || clients[0]?.id || '';
    const check = validateTicketForm({
      clientId: targetClientId,
      subject: tktSubject,
      priority: tktPriority,
      description: tktDescription,
    });
    setTktErrors(check.errors);
    if (!check.valid) return;

    const clientObj = clients.find((c) => c.id === targetClientId) || clients[0];
    setSubmittingTicket(true);
    try {
      const created = await onCreateTicket({
        clientId: clientObj?.id,
        clientName: clientObj?.name || 'Client Account',
        subject: tktSubject.trim(),
        category: tktCategory,
        priority: tktPriority,
        description: tktDescription.trim(),
        createdBy: user?.name || 'Elena Vance',
      });
      toast.success(`Ticket ${created.id} Created`, `${created.priority} SLA tracking started.`);
      setTktSubject('');
      setTktDescription('');
      setTktErrors({});
      setShowCreateTicket(false);
    } finally {
      setSubmittingTicket(false);
    }
  }

  async function handleAssignAgentSubmit(e) {
    e.preventDefault();
    const targetId = assignClientId || clients[0]?.id;
    if (!targetId) return;
    await onReassignClientAgent(targetId, assignAgentId);
    const agent = TEAM_AGENTS.find((a) => a.id === assignAgentId);
    const clientObj = clients.find((c) => c.id === targetId);
    toast.success(
      'Support Engineer Reassigned',
      `${agent?.name || 'Agent'} is now primary owner for ${clientObj?.name || 'client'}.`
    );
    setShowAssignModal(false);
  }

  return (
    <div className="space-y-6">
      {/* Executive Header & Quick Actions */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-[#0D1220] via-[#111827] to-[#172033] p-5 sm:p-6 shadow-xl shadow-black/30">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">Workspace Admin</Badge>
              <span className="text-xs text-[#94A3B8]">
                Every Client. Every Milestone. Every Deadline. Under Control.
              </span>
            </div>
            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
              Agency Operations &amp; SLA Governance
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              Centralized oversight across active B2B onboarding pipelines, priority SLA queues, escalation tiers, and engineer capacity.
            </p>
          </div>

          {/* 4 Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowAddClient(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:bg-indigo-400 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Client
            </button>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-indigo-400/40 hover:bg-[#1E293B]"
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              Create Onboarding
            </button>
            {onCreateTicket && (
              <button
                type="button"
                onClick={() => {
                  setTktClientId(clients[0]?.id || '');
                  setShowCreateTicket(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-sky-400/40 hover:bg-[#1E293B]"
              >
                <TicketPlus className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                Create Ticket
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setAssignClientId(clients[0]?.id || '');
                setShowAssignModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-indigo-400/40 hover:bg-[#1E293B]"
            >
              <UserCog className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              Assign Support Agent
            </button>
          </div>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Clients"
          value={clients.length}
          trend={`${clients.filter((c) => c.tier === 'Enterprise').length} Enterprise`}
          hint={`${clients.filter((c) => c.tier === 'Growth').length} Growth tier accounts`}
          icon={Building2}
          accent="indigo"
          onClick={() => onNavigate('clients')}
        />
        <StatCard
          label="Active Onboarding Projects"
          value={activeOnboardings}
          trend="5-Stage Gate"
          hint="Sequential milestone tracking active"
          icon={Layers}
          accent="blue"
          onClick={() => onNavigate('onboarding')}
        />
        <StatCard
          label="Open Support Tickets"
          value={metrics.openCount}
          trend={`${metrics.complianceRate}% SLA`}
          hint={`${tickets.length} total tracked tickets`}
          icon={LifeBuoy}
          accent="indigo"
          onClick={() => onNavigate('tickets')}
        />
        <StatCard
          label="SLA At Risk"
          value={metrics.atRisk}
          trend="≥75% Window"
          hint="Tier 1 senior agent warning"
          icon={Clock}
          accent="amber"
          onClick={() => onNavigate('sla')}
        />
        <StatCard
          label="SLA Breached"
          value={metrics.breached}
          trend={metrics.breached > 0 ? 'Escalated T2' : 'Nominal'}
          hint={`${metrics.escalated} escalated ticket${metrics.escalated === 1 ? '' : 's'}`}
          icon={AlertOctagon}
          accent="rose"
          onClick={() => onNavigate('sla')}
        />
        <StatCard
          label="Client Health"
          value={`${clientHealthPct}%`}
          trend={`${healthyClients}/${clients.length} Healthy`}
          hint={atRiskClients > 0 ? `${atRiskClients} account flagged At Risk` : 'All accounts healthy'}
          icon={HeartPulse}
          accent={atRiskClients > 0 ? 'amber' : 'emerald'}
          onClick={() => onNavigate('clients')}
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SlaHealthDonutChart tickets={tickets} />
        <PriorityDistributionChart tickets={tickets} />
        <OnboardingStageChart clients={clients} />
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TicketVolumeTimelineChart tickets={tickets} />
        </div>
        <div className="lg:col-span-5">
          <ClientHealthChart clients={clients} />
        </div>
      </div>

      {/* Escalation Alerts + Agent Workload */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title="Escalation Alerts &amp; Breach Queue"
          subtitle="Active tickets breaching or approaching contractual SLA thresholds"
          action={
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 transition-colors hover:text-sky-300"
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
            <div className="divide-y divide-[rgba(148,163,184,0.1)]">
              {breachAlerts.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => {
                    onSelectTicket(ticket.id);
                    onNavigate('tickets');
                  }}
                  className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-400">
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
                    <p className="truncate text-sm font-semibold text-[#F8FAFC]">
                      {ticket.subject}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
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
          subtitle="Live ticket assignment & breach exposure per engineer"
          action={<Users className="h-4 w-4 text-indigo-400" aria-hidden="true" />}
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
                  className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] p-3.5 text-xs transition-colors hover:border-indigo-500/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#F8FAFC]">{agent.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">{agent.specialty}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="blue">{assignedTickets.length} Open</Badge>
                      {breached > 0 && <Badge tone="rose">{breached} Breached</Badge>}
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-[#94A3B8]">
                    Primary Onboarding Engineer for{' '}
                    <strong className="text-[#F8FAFC]">{ownedClients}</strong> account
                    {ownedClients === 1 ? '' : 's'}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Tickets + Upcoming Deadlines + Activity Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-4"
          title="Recent Support Tickets"
          subtitle="Latest client incidents entering triage"
          noPadding
        >
          <div className="divide-y divide-[rgba(148,163,184,0.1)]">
            {recentTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onSelectTicket(t.id);
                  onNavigate('tickets');
                }}
                className="flex w-full flex-col gap-1 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-sky-400">{t.id}</span>
                  <PriorityBadge priority={t.priority} />
                </div>
                <p className="truncate text-xs font-semibold text-[#F8FAFC]">{t.subject}</p>
                <p className="text-[11px] text-[#94A3B8]">
                  {t.clientName} · {formatRelativeTime(t.createdAt)}
                </p>
              </button>
            ))}
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Upcoming SLA Deadlines"
          subtitle="Sorted by nearest contractual resolution target"
          noPadding
        >
          <div className="divide-y divide-[rgba(148,163,184,0.1)]">
            {upcomingDeadlines.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No active deadlines" description="All tickets resolved." />
              </div>
            ) : (
              upcomingDeadlines.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectTicket(t.id);
                    onNavigate('sla');
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold text-sky-400">
                      {t.id} · {t.clientName}
                    </p>
                    <p className="truncate text-xs font-medium text-[#F8FAFC]">{t.subject}</p>
                  </div>
                  <SlaCountdown ticket={t} compact />
                </button>
              ))
            )}
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Recent Onboarding &amp; SLA Activity"
          subtitle="Live operational timeline across accounts"
          action={<Activity className="h-4 w-4 text-sky-400" aria-hidden="true" />}
        >
          <ul className="space-y-3.5">
            {activity.slice(0, 4).map((item) => (
              <li key={item.id} className="flex gap-3 text-xs">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    item.tone === 'rose'
                      ? 'bg-red-500'
                      : item.tone === 'blue'
                      ? 'bg-sky-400'
                      : item.tone === 'navy'
                      ? 'bg-indigo-400'
                      : 'bg-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="leading-relaxed text-[#F8FAFC]">{item.summary}</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                    {item.actor} · {formatRelativeTime(item.timestamp)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Client & Agent Management Table */}
      <Card
        title="Client &amp; Agent Management"
        subtitle="Assign primary engineers and monitor client onboarding completion"
        noPadding
      >
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
            <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th scope="col" className="px-5 py-3.5">Client</th>
                <th scope="col" className="px-5 py-3.5">Onboarding Progress</th>
                <th scope="col" className="px-5 py-3.5">Go-Live Target</th>
                <th scope="col" className="px-5 py-3.5">Assigned Agent</th>
                <th scope="col" className="px-5 py-3.5">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
              {clients.map((client) => {
                const progress = computeOnboardingProgress(milestones, client.id);
                return (
                  <tr key={client.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#F8FAFC]">{client.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {client.industry} · {client.tier}
                      </p>
                    </td>
                    <td className="w-56 px-5 py-3.5">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#94A3B8]">Stage {client.onboardingStage}</span>
                          <span className="font-mono font-semibold text-sky-400">
                            {progress.percent}%
                          </span>
                        </div>
                        <ProgressBar value={progress.percent} size="sm" tone="indigo" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#94A3B8]">{client.goLiveTarget}</td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Assign agent for ${client.name}`}
                        value={client.primaryAgentId}
                        onChange={async (e) => {
                          await onReassignClientAgent(client.id, e.target.value);
                          toast.info('Agent Updated', `Reassigned ${client.name} engineer.`);
                        }}
                        className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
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

        {/* Mobile Card Fallback */}
        <div className="divide-y divide-[rgba(148,163,184,0.1)] md:hidden">
          {clients.map((client) => {
            const progress = computeOnboardingProgress(milestones, client.id);
            return (
              <div key={client.id} className="space-y-3 p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#F8FAFC]">{client.name}</p>
                    <p className="text-[#94A3B8]">
                      {client.industry} · {client.tier}
                    </p>
                  </div>
                  <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                    {client.healthStatus}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#94A3B8]">Stage {client.onboardingStage}</span>
                    <span className="font-mono font-semibold text-sky-400">{progress.percent}%</span>
                  </div>
                  <ProgressBar value={progress.percent} size="sm" tone="indigo" />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[#94A3B8]">Go-live: {client.goLiveTarget}</span>
                  <select
                    aria-label={`Assign agent for ${client.name}`}
                    value={client.primaryAgentId}
                    onChange={(e) => onReassignClientAgent(client.id, e.target.value)}
                    className="rounded-lg border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-2 py-1 text-xs text-[#F8FAFC]"
                  >
                    {TEAM_AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Add New Client Modal */}
      <Modal
        open={showAddClient}
        onClose={() => setShowAddClient(false)}
        title="Initialize Client Onboarding"
        subtitle="Creates client workspace and default Stage 1–4 milestone gates locally"
      >
        <form onSubmit={handleCreateClient} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Organization Name</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Horizon Cloud Corp"
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {formErrors.name && (
              <p className="mt-1 text-red-400">{formErrors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. FinTech"
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              {formErrors.industry && (
                <p className="mt-1 text-red-400">{formErrors.industry}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Plan Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Growth">Growth</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Target Go-Live</label>
              <input
                type="date"
                value={goLiveTarget}
                onChange={(e) => setGoLiveTarget(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              />
              {formErrors.goLiveTarget && (
                <p className="mt-1 text-red-400">{formErrors.goLiveTarget}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Assigned Engineer</label>
              <select
                value={primaryAgentId}
                onChange={(e) => setPrimaryAgentId(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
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
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingClient}
              className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-400 disabled:opacity-60"
            >
              {submittingClient ? 'Creating...' : 'Create Client'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Create Ticket Modal */}
      <Modal
        open={showCreateTicket}
        onClose={() => setShowCreateTicket(false)}
        title="Create Support Ticket"
        subtitle="Stamps automated First Response & Resolution SLA targets"
      >
        <form onSubmit={handleCreateTicketSubmit} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Client Organization</label>
            <select
              value={tktClientId || clients[0]?.id || ''}
              onChange={(e) => setTktClientId(e.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Priority</label>
              <select
                value={tktPriority}
                onChange={(e) => setTktPriority(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                {Object.values(TICKET_PRIORITIES).map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} · {p.label} ({p.firstResponseMinutes}m resp)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Category</label>
              <select
                value={tktCategory}
                onChange={(e) => setTktCategory(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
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
              value={tktSubject}
              onChange={(e) => setTktSubject(e.target.value)}
              placeholder="Summary of issue or blocker (min 5 chars)..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {tktErrors.subject && <p className="mt-1 text-red-400">{tktErrors.subject}</p>}
          </div>
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Impact Description</label>
            <textarea
              rows={3}
              value={tktDescription}
              onChange={(e) => setTktDescription(e.target.value)}
              placeholder="Describe impact and reproduction details (min 15 chars)..."
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {tktErrors.description && (
              <p className="mt-1 text-red-400">{tktErrors.description}</p>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateTicket(false)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingTicket}
              className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-400 disabled:opacity-60"
            >
              {submittingTicket ? 'Creating...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Support Agent Modal */}
      <Modal
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign Support Agent"
        subtitle="Update primary delivery & triage ownership for a client account"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignAgentSubmit} className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Client Account</label>
            <select
              value={assignClientId || clients[0]?.id || ''}
              onChange={(e) => setAssignClientId(e.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Current: {c.primaryAgentName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Support Engineer</label>
            <select
              value={assignAgentId}
              onChange={(e) => setAssignAgentId(e.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            >
              {TEAM_AGENTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.specialty}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAssignModal(false)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-400"
            >
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
