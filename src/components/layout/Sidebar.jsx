import {
  LayoutDashboard,
  CheckSquare,
  LifeBuoy,
  Building2,
  ShieldCheck,
  Network,
  Settings,
  Layers,
  X,
} from 'lucide-react';
import { ROLES } from '../../constants/roles';

const NAV_ITEMS = [
  { id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard, roles: [ROLES.WORKSPACE_ADMIN] },
  { id: 'agent', label: 'Agent Dashboard', icon: LayoutDashboard, roles: [ROLES.SUPPORT_AGENT] },
  { id: 'client', label: 'Client Dashboard', icon: LayoutDashboard, roles: [ROLES.CLIENT] },
  { id: 'onboarding', label: 'Onboarding', icon: CheckSquare, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT] },
  { id: 'tickets', label: 'SLA Ticket Triage', icon: LifeBuoy, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT] },
  { id: 'clients', label: 'Client Accounts', icon: Building2, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT] },
  { id: 'sla', label: 'SLA & Business Rules', icon: ShieldCheck, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT] },
  { id: 'architecture', label: 'Architecture', icon: Network, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT] },
  { id: 'settings', label: 'Workspace & Day 2', icon: Settings, roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT] },
];

export function Sidebar({ activeTab, onSelectTab, userRole, breachedCount, mobileOpen, onCloseMobile }) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole));

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0B1F3A] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">ClientFlow</span>
              <p className="text-[11px] font-medium text-blue-200/80">Onboarding &amp; SLA</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-blue-200/60">
            Workspace
          </p>
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {item.id === 'tickets' && breachedCount > 0 && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {breachedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-lg bg-[#132D52] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Demo Environment</span>
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                In-Memory
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-blue-100/75">
              Requests pass through <code className="text-blue-200">apiClient</code> middleware; Day 2 connects Supabase.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
