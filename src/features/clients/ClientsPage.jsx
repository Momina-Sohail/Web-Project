import { useMemo, useState } from 'react';
import {
  Building2,
  ArrowUpRight,
  Plus,
  Pencil,
  Eye,
  Search,
  Calendar,
  UserCheck,
  LifeBuoy,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { EmptyState } from '../../components/ui/StateViews';
import { PriorityBadge, SlaHealthBadge } from '../../components/ui/SlaBadges';
import { computeOnboardingProgress, getClientMilestones } from '../../services/onboardingService';
import { ONBOARDING_STAGES } from '../../constants/slaRules';
import { TEAM_AGENTS } from '../../data/mockData';
import { validateClientForm } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ClientsPage({
  clients,
  milestones,
  tickets,
  searchQuery = '',
  onSearchChange,
  onNavigateOnboarding,
  onAddClient,
  onUpdateClient,
}) {
  const { permissions } = useAuth();
  const toast = useToast();

  const [tierFilter, setTierFilter] = useState('ALL');
  const [healthFilter, setHealthFilter] = useState('ALL');
  const [detailClientId, setDetailClientId] = useState(null);

  // Add Client Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState('');
  const [addIndustry, setAddIndustry] = useState('');
  const [addTier, setAddTier] = useState('Enterprise');
  const [addGoLive, setAddGoLive] = useState('');
  const [addAgentId, setAddAgentId] = useState(TEAM_AGENTS[0].id);
  const [addErrors, setAddErrors] = useState({});
  const [addSubmitting, setAddSubmitting] = useState(false);

  // Edit Client Modal
  const [editingClient, setEditingClient] = useState(null);
  const [editName, setEditName] = useState('');
  const [editIndustry, setEditIndustry] = useState('');
  const [editTier, setEditTier] = useState('Enterprise');
  const [editGoLive, setEditGoLive] = useState('');
  const [editHealth, setEditHealth] = useState('Healthy');
  const [editAgentId, setEditAgentId] = useState(TEAM_AGENTS[0].id);
  const [editErrors, setEditErrors] = useState({});
  const [editSubmitting, setEditSubmitting] = useState(false);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((c) => {
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.primaryAgentName.toLowerCase().includes(q) ||
        c.csmOwner.toLowerCase().includes(q);
      const matchTier = tierFilter === 'ALL' || c.tier === tierFilter;
      const matchHealth = healthFilter === 'ALL' || c.healthStatus === healthFilter;
      return matchSearch && matchTier && matchHealth;
    });
  }, [clients, searchQuery, tierFilter, healthFilter]);

  const detailClient = clients.find((c) => c.id === detailClientId) || null;
  const detailMilestones = detailClient ? getClientMilestones(milestones, detailClient.id) : [];
  const detailProgress = detailClient
    ? computeOnboardingProgress(milestones, detailClient.id)
    : { completed: 0, total: 0, percent: 0 };
  const detailTickets = detailClient
    ? tickets.filter((t) => t.clientId === detailClient.id)
    : [];

  function openEditModal(client) {
    setEditingClient(client);
    setEditName(client.name);
    setEditIndustry(client.industry);
    setEditTier(client.tier);
    setEditGoLive(client.goLiveTarget);
    setEditHealth(client.healthStatus);
    setEditAgentId(client.primaryAgentId);
    setEditErrors({});
  }

  async function handleAddSubmit(e) {
    e.preventDefault();
    const check = validateClientForm({
      name: addName,
      industry: addIndustry,
      tier: addTier,
      goLiveTarget: addGoLive,
    });
    setAddErrors(check.errors);
    if (!check.valid) return;

    const agent = TEAM_AGENTS.find((a) => a.id === addAgentId);
    setAddSubmitting(true);
    try {
      const created = await onAddClient?.({
        name: addName,
        industry: addIndustry,
        tier: addTier,
        goLiveTarget: addGoLive,
        primaryAgentId: addAgentId,
        primaryAgentName: agent?.name || 'Marcus Chen',
      });
      toast.success('Client Added', `${created?.name || addName} onboarding pipeline initialized.`);
      setAddName('');
      setAddIndustry('');
      setAddGoLive('');
      setAddErrors({});
      setShowAddModal(false);
    } finally {
      setAddSubmitting(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editingClient) return;
    const check = validateClientForm({
      name: editName,
      industry: editIndustry,
      tier: editTier,
      goLiveTarget: editGoLive,
    });
    setEditErrors(check.errors);
    if (!check.valid) return;

    const agent = TEAM_AGENTS.find((a) => a.id === editAgentId);
    setEditSubmitting(true);
    try {
      await onUpdateClient?.(editingClient.id, {
        name: editName.trim(),
        industry: editIndustry.trim(),
        tier: editTier,
        goLiveTarget: editGoLive,
        healthStatus: editHealth,
        primaryAgentId: editAgentId,
        primaryAgentName: agent?.name || editingClient.primaryAgentName,
      });
      toast.success('Client Updated', `${editName.trim()} details saved.`);
      setEditingClient(null);
    } finally {
      setEditSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          {onSearchChange && (
            <div className="relative w-full sm:w-56 md:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                aria-label="Search clients"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search clients..."
                className="w-full rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] py-1.5 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <select
            aria-label="Filter by plan tier"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Tiers</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Growth">Growth</option>
          </select>

          <select
            aria-label="Filter by account health"
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Health States</option>
            <option value="Healthy">Healthy</option>
            <option value="At Risk">At Risk</option>
          </select>
        </div>

        {permissions.canEditSlaPolicies && onAddClient && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Client
          </button>
        )}
      </div>

      {/* Directory Table + Mobile Cards */}
      <Card
        title={`Client Directory (${filteredClients.length})`}
        subtitle="Active B2B organizations, onboarding stage gates, account health, and go-live targets"
        noPadding
      >
        {filteredClients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching client accounts"
              description="Clear search or filters, or initialize a new client onboarding."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setTierFilter('ALL');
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
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
                <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">Organization &amp; Contact</th>
                    <th scope="col" className="px-5 py-3.5">Tier / ARR</th>
                    <th scope="col" className="px-5 py-3.5">Onboarding Stage</th>
                    <th scope="col" className="px-5 py-3.5">Active Tickets</th>
                    <th scope="col" className="px-5 py-3.5">Assigned Agent</th>
                    <th scope="col" className="px-5 py-3.5">Go-Live Target</th>
                    <th scope="col" className="px-5 py-3.5">Account Health</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
                  {filteredClients.map((client) => {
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
                      <tr
                        key={client.id}
                        className="transition-colors hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25">
                              <Building2 className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#F8FAFC]">{client.name}</p>
                              <p className="text-[11px] text-[#94A3B8]">
                                {client.industry} · CSM: {client.csmOwner}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#F8FAFC]">{client.tier}</p>
                          <p className="font-mono text-[11px] text-[#94A3B8]">{client.contractValue}</p>
                        </td>
                        <td className="w-56 px-5 py-4">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-[#94A3B8]">
                                S{client.onboardingStage}: {stageName}
                              </span>
                              <span className="font-mono font-semibold text-sky-400">
                                {progress.percent}%
                              </span>
                            </div>
                            <ProgressBar value={progress.percent} size="sm" tone="indigo" />
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono font-semibold text-[#F8FAFC]">
                            {openTickets.length}
                          </span>
                          {breachedCount > 0 && (
                            <span className="ml-2 text-[11px] font-semibold text-red-400">
                              ({breachedCount} breached)
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 font-medium text-[#F8FAFC]">
                          {client.primaryAgentName}
                        </td>
                        <td className="px-5 py-4 font-mono text-[#94A3B8]">
                          {client.goLiveTarget}
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                            {client.healthStatus}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailClientId(client.id)}
                              title="Client details"
                              className="inline-flex items-center gap-1 rounded-lg border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-2.5 py-1.5 text-[11px] font-medium text-[#F8FAFC] transition-colors hover:border-indigo-400/40"
                            >
                              <Eye className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                              Details
                            </button>
                            {permissions.canEditSlaPolicies && onUpdateClient && (
                              <button
                                type="button"
                                onClick={() => openEditModal(client)}
                                title="Edit client"
                                aria-label={`Edit ${client.name}`}
                                className="rounded-lg border border-[rgba(148,163,184,0.18)] bg-[#0D1220] p-1.5 text-[#94A3B8] transition-colors hover:text-white"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onNavigateOnboarding(client.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-300 ring-1 ring-indigo-500/30 transition-colors hover:bg-indigo-500/25"
                            >
                              Pipeline <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="divide-y divide-[rgba(148,163,184,0.1)] lg:hidden">
              {filteredClients.map((client) => {
                const progress = computeOnboardingProgress(milestones, client.id);
                const openTickets = tickets.filter(
                  (t) =>
                    t.clientId === client.id &&
                    t.status !== 'Resolved' &&
                    t.status !== 'Closed'
                );
                return (
                  <div key={client.id} className="space-y-3 p-4 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#F8FAFC]">{client.name}</p>
                        <p className="text-[#94A3B8]">
                          {client.industry} · {client.tier} ({client.contractValue})
                        </p>
                      </div>
                      <Badge tone={client.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                        {client.healthStatus}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#94A3B8]">Stage {client.onboardingStage} / 5</span>
                        <span className="font-mono font-semibold text-sky-400">
                          {progress.percent}%
                        </span>
                      </div>
                      <ProgressBar value={progress.percent} size="sm" tone="indigo" />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                      <span>Agent: {client.primaryAgentName}</span>
                      <span>Open tickets: {openTickets.length}</span>
                      <span>Go-live: {client.goLiveTarget}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDetailClientId(client.id)}
                        className="rounded-lg border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 font-medium text-[#F8FAFC]"
                      >
                        Details
                      </button>
                      {permissions.canEditSlaPolicies && onUpdateClient && (
                        <button
                          type="button"
                          onClick={() => openEditModal(client)}
                          className="rounded-lg border border-[rgba(148,163,184,0.18)] bg-[#0D1220] px-3 py-1.5 font-medium text-[#94A3B8]"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onNavigateOnboarding(client.id)}
                        className="rounded-lg bg-indigo-500/20 px-3 py-1.5 font-semibold text-indigo-300"
                      >
                        Pipeline →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>

      {/* Client Detail Modal */}
      <Modal
        open={Boolean(detailClient)}
        onClose={() => setDetailClientId(null)}
        title={detailClient?.name || 'Client Details'}
        subtitle={
          detailClient
            ? `${detailClient.industry} · ${detailClient.tier} (${detailClient.contractValue})`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {detailClient && (
          <div className="space-y-5 p-5 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                  <UserCheck className="h-3.5 w-3.5 text-indigo-400" /> Delivery Team
                </p>
                <p className="mt-1 font-semibold text-[#F8FAFC]">{detailClient.primaryAgentName}</p>
                <p className="text-[11px] text-[#94A3B8]">CSM: {detailClient.csmOwner}</p>
              </div>
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" /> Target Go-Live
                </p>
                <p className="mt-1 font-mono font-semibold text-[#F8FAFC]">
                  {detailClient.goLiveTarget}
                </p>
                <p className="text-[11px] text-[#94A3B8]">Stage {detailClient.onboardingStage} / 5</p>
              </div>
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                  <LifeBuoy className="h-3.5 w-3.5 text-amber-400" /> Account Health
                </p>
                <div className="mt-1.5">
                  <Badge tone={detailClient.healthStatus === 'At Risk' ? 'rose' : 'emerald'}>
                    {detailClient.healthStatus}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#F8FAFC]">Onboarding Overview</span>
                <span className="font-mono font-semibold text-sky-400">
                  {detailProgress.completed}/{detailProgress.total} ({detailProgress.percent}%)
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={detailProgress.percent} size="sm" tone="indigo" />
              </div>
              <div className="mt-3 space-y-1.5">
                {detailMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-lg bg-[#111827] px-3 py-2"
                  >
                    <span className="truncate text-[#F8FAFC]">
                      S{m.stage}: {m.title}
                    </span>
                    <Badge
                      tone={
                        m.status === 'Completed'
                          ? 'emerald'
                          : m.status === 'Blocked'
                          ? 'rose'
                          : 'blue'
                      }
                    >
                      {m.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-semibold text-[#F8FAFC]">
                Associated Tickets ({detailTickets.length})
              </p>
              {detailTickets.length === 0 ? (
                <p className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] p-3 text-[#94A3B8]">
                  No tickets logged for this client.
                </p>
              ) : (
                <div className="space-y-2">
                  {detailTickets.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-sky-400">{t.id}</span>
                        <span className="ml-2 text-[#F8FAFC]">{t.subject}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <PriorityBadge priority={t.priority} />
                        <SlaHealthBadge health={t.sla.health} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = detailClient.id;
                  setDetailClientId(null);
                  onNavigateOnboarding(id);
                }}
                className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400"
              >
                Open Onboarding Pipeline →
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Client Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Client Account"
        subtitle="Initializes client directory record and Stage 1–4 onboarding gates"
      >
        <form onSubmit={handleAddSubmit} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Organization Name</label>
            <input
              type="text"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="e.g. Horizon Cloud Corp"
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            />
            {addErrors.name && <p className="mt-1 text-red-400">{addErrors.name}</p>}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Industry</label>
              <input
                type="text"
                value={addIndustry}
                onChange={(e) => setAddIndustry(e.target.value)}
                placeholder="e.g. FinTech"
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              />
              {addErrors.industry && <p className="mt-1 text-red-400">{addErrors.industry}</p>}
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Plan Tier</label>
              <select
                value={addTier}
                onChange={(e) => setAddTier(e.target.value)}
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
                value={addGoLive}
                onChange={(e) => setAddGoLive(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              />
              {addErrors.goLiveTarget && (
                <p className="mt-1 text-red-400">{addErrors.goLiveTarget}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Assigned Engineer</label>
              <select
                value={addAgentId}
                onChange={(e) => setAddAgentId(e.target.value)}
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
              onClick={() => setShowAddModal(false)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addSubmitting}
              className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {addSubmitting ? 'Creating...' : 'Create Client'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Client Modal */}
      <Modal
        open={Boolean(editingClient)}
        onClose={() => setEditingClient(null)}
        title={`Edit Client · ${editingClient?.name || ''}`}
        subtitle="Update organization tier, health status, go-live target, or assigned engineer"
      >
        <form onSubmit={handleEditSubmit} noValidate className="space-y-4 p-5 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Organization Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
            />
            {editErrors.name && <p className="mt-1 text-red-400">{editErrors.name}</p>}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Industry</label>
              <input
                type="text"
                value={editIndustry}
                onChange={(e) => setEditIndustry(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              />
              {editErrors.industry && <p className="mt-1 text-red-400">{editErrors.industry}</p>}
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Plan Tier</label>
              <select
                value={editTier}
                onChange={(e) => setEditTier(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Growth">Growth</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Target Go-Live</label>
              <input
                type="date"
                value={editGoLive}
                onChange={(e) => setEditGoLive(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Account Health</label>
              <select
                value={editHealth}
                onChange={(e) => setEditHealth(e.target.value)}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-3 py-2 text-[#F8FAFC] focus:border-indigo-500 focus:outline-none"
              >
                <option value="Healthy">Healthy</option>
                <option value="At Risk">At Risk</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-semibold text-[#F8FAFC]">Assigned Agent</label>
              <select
                value={editAgentId}
                onChange={(e) => setEditAgentId(e.target.value)}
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
              onClick={() => setEditingClient(null)}
              className="rounded-xl border border-[rgba(148,163,184,0.2)] px-3.5 py-2 font-medium text-[#94A3B8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editSubmitting}
              className="rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              {editSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
