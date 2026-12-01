import { useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { TicketsPage } from './features/tickets/TicketsPage';
import { ClientsPage } from './features/clients/ClientsPage';
import { SlaPoliciesPage } from './features/sla/SlaPoliciesPage';
import { ArchitecturePage } from './features/architecture/ArchitecturePage';
import { SettingsPage } from './features/settings/SettingsPage';
import {
  INITIAL_ACTIVITY,
  INITIAL_CLIENTS,
  INITIAL_MILESTONES,
  INITIAL_TICKETS,
} from './data/mockData';
import { getVisibleClients } from './services/onboardingService';
import { enrichTicketsWithSla, getVisibleTickets } from './services/ticketService';
import { ROLES } from './constants/roles';

const TAB_TITLES = {
  dashboard: 'Executive & Operational Overview',
  onboarding: 'Client Onboarding Pipelines',
  tickets: 'SLA Ticket Triage Queue',
  clients: 'Client Accounts Directory',
  sla: 'SLA Policies & Business Rules',
  architecture: 'System Architecture & Day 2 Blueprint',
  settings: 'Workspace & Day 2 Readiness',
};

const ROUTE_TO_TAB = {
  '/': 'dashboard',
  '/onboarding': 'onboarding',
  '/tickets': 'tickets',
  '/clients': 'clients',
  '/sla': 'sla',
  '/architecture': 'architecture',
  '/settings': 'settings',
};

const TAB_TO_ROUTE = {
  dashboard: '/',
  onboarding: '/onboarding',
  tickets: '/tickets',
  clients: '/clients',
  sla: '/sla',
  architecture: '/architecture',
  settings: '/settings',
};

function getInitialTabFromUrl() {
  if (typeof window === 'undefined') return 'dashboard';
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  return ROUTE_TO_TAB[normalized] || 'dashboard';
}

function ClientFlowWorkspace() {
  const { user, role } = useAuth();
  const [activeTab, setActiveTab] = useState(getInitialTabFromUrl);
  const [searchQuery, setSearchQuery] = useState('');
  const [milestones, setMilestones] = useState(INITIAL_MILESTONES);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [selectedTicketId, setSelectedTicketId] = useState(INITIAL_TICKETS[0].id);

  // Guard client role from restricted agency tabs when switching roles
  const resolvedTab =
    role === ROLES.CLIENT && (activeTab === 'clients' || activeTab === 'settings')
      ? 'dashboard'
      : activeTab;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      setActiveTab(getInitialTabFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateToTab(nextTab) {
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      const nextPath = TAB_TO_ROUTE[nextTab] || '/';
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
  }

  const visibleClients = useMemo(
    () => getVisibleClients(INITIAL_CLIENTS, user),
    [user]
  );

  const visibleTickets = useMemo(() => {
    const scoped = getVisibleTickets(tickets, user);
    return enrichTicketsWithSla(scoped);
  }, [tickets, user]);

  const breachedCount = visibleTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed' && t.sla.health === 'Breached'
  ).length;

  const atRiskOrBreachedCount = visibleTickets.filter(
    (t) =>
      t.status !== 'Resolved' &&
      t.status !== 'Closed' &&
      (t.sla.health === 'Breached' || t.sla.health === 'At Risk')
  ).length;

  function appendActivity(summary, tone = 'blue') {
    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: user.name,
        summary,
        tone,
      },
      ...prev,
    ]);
  }

  function handleUpdateMilestoneStatus(milestoneId, nextStatus) {
    setMilestones((prev) =>
      prev.map((m) => (m.id === milestoneId ? { ...m, status: nextStatus } : m))
    );
    const target = milestones.find((m) => m.id === milestoneId);
    if (target) {
      appendActivity(`Updated milestone "${target.title}" to ${nextStatus}.`, 'navy');
    }
  }

  function handleUpdateTicket(ticketId, patch) {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, ...patch } : t))
    );
    if (patch.escalationTier) {
      appendActivity(`${ticketId} escalated to Tier ${patch.escalationTier}.`, 'rose');
    } else if (patch.status) {
      appendActivity(`${ticketId} status changed to ${patch.status}.`, 'blue');
    } else if (patch.firstRespondedAt) {
      appendActivity(`First response logged on ${ticketId}.`, 'blue');
    }
  }

  function handleCreateTicket(payload) {
    const nextNumber = 1043 + tickets.length;
    const created = {
      id: `TKT-${nextNumber}`,
      clientId: payload.clientId,
      clientName: payload.clientName,
      subject: payload.subject,
      category: payload.category,
      priority: payload.priority,
      status: 'Open',
      assigneeId: 'usr-agent-1',
      assigneeName: 'Marcus Chen',
      createdBy: payload.createdBy,
      createdAt: new Date().toISOString(),
      firstRespondedAt: null,
      resolvedAt: null,
      escalationTier: 0,
      description: payload.description,
      internalNote: 'Newly triaged ticket awaiting initial engineer review.',
    };
    setTickets((prev) => [created, ...prev]);
    setSelectedTicketId(created.id);
    appendActivity(`Created ${created.id} (${created.priority}) for ${created.clientName}.`, 'blue');
  }

  return (
    <AppShell
      activeTab={resolvedTab}
      onSelectTab={navigateToTab}
      pageTitle={TAB_TITLES[resolvedTab]}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      breachedCount={breachedCount}
      atRiskOrBreachedCount={atRiskOrBreachedCount}
    >
      {resolvedTab === 'dashboard' && (
        <DashboardPage
          clients={visibleClients}
          milestones={milestones}
          tickets={visibleTickets}
          activity={activity}
          onNavigate={navigateToTab}
          onSelectTicket={setSelectedTicketId}
        />
      )}

      {resolvedTab === 'onboarding' && (
        <OnboardingPage
          clients={visibleClients}
          milestones={milestones}
          onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
        />
      )}

      {resolvedTab === 'tickets' && (
        <TicketsPage
          tickets={visibleTickets}
          clients={visibleClients}
          selectedTicketId={selectedTicketId}
          onSelectTicket={setSelectedTicketId}
          onUpdateTicket={handleUpdateTicket}
          onCreateTicket={handleCreateTicket}
          searchQuery={searchQuery}
        />
      )}

      {resolvedTab === 'clients' && (
        <ClientsPage
          clients={visibleClients}
          milestones={milestones}
          tickets={visibleTickets}
          onNavigateOnboarding={() => navigateToTab('onboarding')}
        />
      )}

      {resolvedTab === 'sla' && <SlaPoliciesPage />}

      {resolvedTab === 'architecture' && <ArchitecturePage />}

      {resolvedTab === 'settings' && <SettingsPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ClientFlowWorkspace />
    </AuthProvider>
  );
}
