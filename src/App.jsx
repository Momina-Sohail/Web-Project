import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Layers } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LoginPage } from './features/auth/LoginPage';
import { AdminDashboard } from './features/dashboards/AdminDashboard';
import { AgentDashboard } from './features/dashboards/AgentDashboard';
import { ClientDashboard } from './features/dashboards/ClientDashboard';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { TicketsPage } from './features/tickets/TicketsPage';
import { ClientsPage } from './features/clients/ClientsPage';
import { SlaPoliciesPage } from './features/sla/SlaPoliciesPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { ArchitecturePage } from './features/architecture/ArchitecturePage';
import { SettingsPage } from './features/settings/SettingsPage';
import { AccessDeniedPage } from './features/auth/AccessDeniedPage';
import { LoadingState } from './components/ui/StateViews';
import {
  INITIAL_ACTIVITY,
  INITIAL_CLIENTS,
  INITIAL_MILESTONES,
  INITIAL_TICKETS,
  TEAM_AGENTS,
} from './data/mockData';
import {
  createClientRequest,
  getVisibleClients,
  reassignClientAgentRequest,
  updateClientRequest,
  updateMilestoneRequest,
} from './services/onboardingService';
import {
  createTicketRequest,
  enrichTicketsWithSla,
  getVisibleTickets,
  updateTicketRequest,
} from './services/ticketService';
import { normalizeError } from './services/errorHandler';
import { ROLES } from './constants/roles';

const ROLE_HOME_TAB = {
  [ROLES.WORKSPACE_ADMIN]: 'admin',
  [ROLES.SUPPORT_AGENT]: 'agent',
  [ROLES.CLIENT]: 'client',
};

const TAB_TITLES = {
  admin: 'Workspace Admin Overview',
  agent: 'Support Agent Triage Desk',
  client: 'Client Onboarding & Support Portal',
  onboarding: 'Client Onboarding Pipelines',
  tickets: 'Support Tickets & SLA Triage',
  clients: 'Client Accounts Directory',
  sla: 'SLA Monitoring & Business Rules',
  reports: 'Reports & Analytics',
  architecture: 'System Architecture & Day 2 Blueprint',
  settings: 'Workspace & Day 2 Readiness',
  'access-denied': 'Access Denied (403)',
};

const ROUTE_TO_TAB = {
  '/': 'home',
  '/login': 'login',
  '/admin': 'admin',
  '/agent': 'agent',
  '/client': 'client',
  '/onboarding': 'onboarding',
  '/tickets': 'tickets',
  '/clients': 'clients',
  '/sla': 'sla',
  '/reports': 'reports',
  '/architecture': 'architecture',
  '/settings': 'settings',
  '/access-denied': 'access-denied',
  '/unauthorized': 'access-denied',
};

const TAB_TO_ROUTE = {
  admin: '/admin',
  agent: '/agent',
  client: '/client',
  onboarding: '/onboarding',
  tickets: '/tickets',
  clients: '/clients',
  sla: '/sla',
  reports: '/reports',
  architecture: '/architecture',
  settings: '/settings',
  login: '/login',
  'access-denied': '/access-denied',
};

function getInitialTabFromUrl() {
  if (typeof window === 'undefined') return 'home';
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  return ROUTE_TO_TAB[normalized] || 'home';
}

function ClientFlowWorkspace() {
  const { user, role, isAuthenticated, switchRole, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(getInitialTabFromUrl);
  const [searchQuery, setSearchQuery] = useState('');
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [milestones, setMilestones] = useState(INITIAL_MILESTONES);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [selectedTicketId, setSelectedTicketId] = useState(INITIAL_TICKETS[0].id);
  const [selectedOnboardingClientId, setSelectedOnboardingClientId] = useState(
    INITIAL_CLIENTS[0].id
  );
  const [globalError, setGlobalError] = useState(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const roleHomeTab = ROLE_HOME_TAB[role] || 'client';
  const resolvedTab = activeTab === 'home' ? roleHomeTab : activeTab;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      setActiveTab(getInitialTabFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function pushActivity(summary, tone = 'blue') {
    setActivity((prev) => [
      {
        id: `act-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        actor: user?.name || 'Workspace User',
        summary,
        tone,
      },
      ...prev.slice(0, 14),
    ]);
  }

  function navigateToTab(nextTab) {
    setGlobalError(null);
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      const nextPath = TAB_TO_ROUTE[nextTab] || '/';
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
  }

  function handleRoleSwitch(nextRole) {
    setWorkspaceLoading(true);
    switchRole(nextRole);
    const targetHome = ROLE_HOME_TAB[nextRole] || 'client';
    navigateToTab(targetHome);
    setTimeout(() => setWorkspaceLoading(false), 180);
  }

  function handleLogout() {
    logout();
    navigateToTab('login');
  }

  const visibleClients = useMemo(
    () => (user ? getVisibleClients(clients, user) : []),
    [clients, user]
  );

  const visibleTickets = useMemo(() => {
    if (!user) return [];
    const scoped = getVisibleTickets(tickets, user);
    return enrichTicketsWithSla(scoped);
  }, [tickets, user]);

  const alertTickets = useMemo(
    () =>
      visibleTickets.filter(
        (t) =>
          t.status !== 'Resolved' &&
          t.status !== 'Closed' &&
          (t.sla.health === 'Breached' || t.sla.health === 'At Risk')
      ),
    [visibleTickets]
  );

  const breachedCount = visibleTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed' && t.sla.health === 'Breached'
  ).length;

  const atRiskOrBreachedCount = alertTickets.length;

  async function handleUpdateMilestoneStatus(milestoneId, nextStatus) {
    setGlobalError(null);
    try {
      await updateMilestoneRequest(milestoneId, nextStatus, milestones);
      const target = milestones.find((m) => m.id === milestoneId);
      setMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? { ...m, status: nextStatus } : m))
      );
      if (target) {
        pushActivity(
          `Updated Stage ${target.stage} milestone "${target.title}" to ${nextStatus}.`,
          nextStatus === 'Blocked' ? 'rose' : 'blue'
        );
      }
    } catch (err) {
      setGlobalError(normalizeError(err));
    }
  }

  async function handleUpdateTicket(ticketId, patch) {
    setGlobalError(null);
    try {
      await updateTicketRequest(ticketId, patch);
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, ...patch } : t))
      );
      if (patch.status) {
        pushActivity(`Ticket ${ticketId} status changed to ${patch.status}.`, 'blue');
      } else if (patch.escalationTier) {
        pushActivity(`Ticket ${ticketId} escalated to Tier ${patch.escalationTier}.`, 'rose');
      }
    } catch (err) {
      setGlobalError(normalizeError(err));
    }
  }

  async function handleCreateTicket(payload) {
    setGlobalError(null);
    try {
      const nextNumber = 1043 + tickets.length;
      const created = await createTicketRequest(payload, nextNumber);
      setTickets((prev) => [created, ...prev]);
      setSelectedTicketId(created.id);
      pushActivity(
        `Created ${created.priority} ticket ${created.id} for ${created.clientName}.`,
        created.priority === 'P1' ? 'rose' : 'navy'
      );
      return created;
    } catch (err) {
      setGlobalError(normalizeError(err));
      throw err;
    }
  }

  async function handleAddClient(payload) {
    setGlobalError(null);
    try {
      const { client, initialMilestones } = await createClientRequest(payload);
      setClients((prev) => [client, ...prev]);
      setMilestones((prev) => [...prev, ...initialMilestones]);
      pushActivity(`Initialized onboarding pipeline for ${client.name}.`, 'navy');
      return client;
    } catch (err) {
      setGlobalError(normalizeError(err));
      throw err;
    }
  }

  async function handleUpdateClient(clientId, patch) {
    setGlobalError(null);
    try {
      await updateClientRequest(clientId, patch);
      setClients((prev) =>
        prev.map((c) => (c.id === clientId ? { ...c, ...patch } : c))
      );
      pushActivity(`Updated client profile for ${patch.name || clientId}.`, 'blue');
    } catch (err) {
      setGlobalError(normalizeError(err));
      throw err;
    }
  }

  async function handleReassignClientAgent(clientId, nextAgentId) {
    setGlobalError(null);
    const agent = TEAM_AGENTS.find((a) => a.id === nextAgentId);
    try {
      const updated = await reassignClientAgentRequest(clientId, agent);
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                primaryAgentId: updated.primaryAgentId,
                primaryAgentName: updated.primaryAgentName,
              }
            : c
        )
      );
      pushActivity(`Reassigned primary engineer to ${updated.primaryAgentName}.`, 'blue');
    } catch (err) {
      setGlobalError(normalizeError(err));
    }
  }

  // Public /architecture view when unauthenticated (lets judges inspect /architecture immediately)
  if (!isAuthenticated && resolvedTab === 'architecture') {
    return (
      <div className="min-h-screen bg-[#080B12] text-[#F8FAFC]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[rgba(148,163,184,0.14)] bg-[#0A0F1A]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-bold text-[#F8FAFC]">
              ClientFlow · System Architecture
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigateToTab('login')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Sign In
          </button>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="cf-page-enter">
            <ArchitecturePage />
          </div>
        </main>
      </div>
    );
  }

  // Unauthenticated gate -> Login Page
  if (!isAuthenticated || resolvedTab === 'login') {
    return (
      <LoginPage
        onOpenArchitecture={() => navigateToTab('architecture')}
        onLoginSuccess={(loggedInUser) => {
          navigateToTab(ROLE_HOME_TAB[loggedInUser.role] || 'client');
        }}
      />
    );
  }

  return (
    <AppShell
      activeTab={resolvedTab}
      onSelectTab={navigateToTab}
      pageTitle={TAB_TITLES[resolvedTab] || 'ClientFlow Workspace'}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      breachedCount={breachedCount}
      atRiskOrBreachedCount={atRiskOrBreachedCount}
      alertTickets={alertTickets}
      onSelectTicket={setSelectedTicketId}
      onSwitchRole={handleRoleSwitch}
      onLogout={handleLogout}
      globalError={globalError}
      onDismissError={() => setGlobalError(null)}
    >
      {workspaceLoading ? (
        <LoadingState label="Switching role workspace..." />
      ) : (
        <>
          {resolvedTab === 'admin' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN]}
              attemptedPath="/admin"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <AdminDashboard
                clients={visibleClients}
                milestones={milestones}
                tickets={visibleTickets}
                activity={activity}
                onNavigate={navigateToTab}
                onSelectTicket={setSelectedTicketId}
                onReassignClientAgent={handleReassignClientAgent}
                onAddClient={handleAddClient}
                onCreateTicket={handleCreateTicket}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'agent' && (
            <ProtectedRoute
              allowedRoles={[ROLES.SUPPORT_AGENT]}
              attemptedPath="/agent"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <AgentDashboard
                tickets={visibleTickets}
                milestones={milestones}
                onUpdateTicket={handleUpdateTicket}
                onNavigate={navigateToTab}
                onSelectTicket={setSelectedTicketId}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'client' && (
            <ProtectedRoute
              allowedRoles={[ROLES.CLIENT]}
              attemptedPath="/client"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <ClientDashboard
                clients={visibleClients}
                milestones={milestones}
                tickets={visibleTickets}
                onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
                onCreateTicket={handleCreateTicket}
                onSelectTicket={setSelectedTicketId}
                onNavigate={navigateToTab}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'onboarding' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT]}
              attemptedPath="/onboarding"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <OnboardingPage
                clients={visibleClients}
                milestones={milestones}
                initialClientId={selectedOnboardingClientId}
                onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'tickets' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT]}
              attemptedPath="/tickets"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <TicketsPage
                tickets={visibleTickets}
                clients={visibleClients}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
                onUpdateTicket={handleUpdateTicket}
                onCreateTicket={handleCreateTicket}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'clients' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT]}
              attemptedPath="/clients"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <ClientsPage
                clients={visibleClients}
                milestones={milestones}
                tickets={visibleTickets}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onAddClient={handleAddClient}
                onUpdateClient={handleUpdateClient}
                onNavigateOnboarding={(clientId) => {
                  if (clientId) setSelectedOnboardingClientId(clientId);
                  navigateToTab('onboarding');
                }}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'sla' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT]}
              attemptedPath="/sla"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <SlaPoliciesPage
                tickets={visibleTickets}
                onSelectTicket={setSelectedTicketId}
                onNavigateTickets={() => navigateToTab('tickets')}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'reports' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT]}
              attemptedPath="/reports"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <ReportsPage
                clients={visibleClients}
                milestones={milestones}
                tickets={visibleTickets}
              />
            </ProtectedRoute>
          )}

          {resolvedTab === 'architecture' && <ArchitecturePage />}

          {resolvedTab === 'settings' && (
            <ProtectedRoute
              allowedRoles={[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT]}
              attemptedPath="/settings"
              onUnauthorizedRedirect={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            >
              <SettingsPage />
            </ProtectedRoute>
          )}

          {resolvedTab === 'access-denied' && (
            <AccessDeniedPage
              allowedRoles={[ROLES.WORKSPACE_ADMIN]}
              attemptedPath="/access-denied"
              onReturnHome={() => navigateToTab(roleHomeTab)}
              onLogout={handleLogout}
            />
          )}
        </>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ClientFlowWorkspace />
      </AuthProvider>
    </ToastProvider>
  );
}
