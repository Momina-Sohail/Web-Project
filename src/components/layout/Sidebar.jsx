import {
  LayoutDashboard,
  CheckSquare,
  LifeBuoy,
  Building2,
  ShieldCheck,
  BarChart3,
  Network,
  Settings,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { ROLES } from '../../constants/roles';

const NAV_ITEMS = [
  {
    id: 'admin',
    label: 'Overview',
    icon: LayoutDashboard,
    roles: [ROLES.WORKSPACE_ADMIN],
  },
  {
    id: 'agent',
    label: 'Overview',
    icon: LayoutDashboard,
    roles: [ROLES.SUPPORT_AGENT],
  },
  {
    id: 'client',
    label: 'Overview',
    icon: LayoutDashboard,
    roles: [ROLES.CLIENT],
  },
  {
    id: 'clients',
    label: 'Clients',
    icon: Building2,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT],
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    icon: CheckSquare,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT],
  },
  {
    id: 'tickets',
    label: 'Support Tickets',
    icon: LifeBuoy,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT],
  },
  {
    id: 'sla',
    label: 'SLA Monitoring',
    icon: ShieldCheck,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT],
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: BarChart3,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT],
  },
  {
    id: 'architecture',
    label: 'Architecture',
    icon: Network,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    roles: [ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT],
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  userRole,
  breachedCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole));

  return (
    <>
      {mobileOpen && (
        <div
          className="cf-overlay-enter fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[rgba(148,163,184,0.14)] bg-[#0A0F1A] text-[#94A3B8] transition-all duration-250 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-[76px]' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-[rgba(148,163,184,0.12)] ${
            collapsed ? 'justify-between px-4 lg:justify-center lg:px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/20">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className={`min-w-0 transition-opacity duration-200 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block truncate text-sm font-bold tracking-tight text-[#F8FAFC]">
                ClientFlow
              </span>
              <p className="truncate text-[11px] font-medium text-sky-400/90">
                Onboarding &amp; SLA
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC] lg:inline-flex"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {!collapsed && (
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Workspace
            </p>
          )}
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group relative flex w-full items-center ${
                  collapsed ? 'lg:justify-center lg:px-0' : 'justify-between px-3'
                } rounded-xl py-2.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                  isActive
                    ? 'bg-indigo-500/15 text-[#F8FAFC] ring-1 ring-inset ring-indigo-500/30'
                    : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-400"
                    aria-hidden="true"
                  />
                )}
                <span className="flex items-center gap-3 px-3 lg:px-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-indigo-400'
                        : 'text-[#94A3B8] group-hover:text-sky-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
                </span>
                {item.id === 'tickets' && breachedCount > 0 && (
                  <span
                    className={`rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-300 ring-1 ring-red-500/30 ${
                      collapsed ? 'lg:absolute lg:right-1.5 lg:top-1.5 lg:px-1.5 lg:py-0' : ''
                    }`}
                  >
                    {breachedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Collapse Trigger + Environment Card */}
        <div className="border-t border-[rgba(148,163,184,0.12)] p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="hidden w-full items-center justify-center rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] py-2.5 text-[#94A3B8] transition-colors hover:border-indigo-500/40 hover:text-white lg:flex"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <div className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#0D1220] p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F8FAFC]">Demo Runtime</span>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-500/25">
                  In-Memory
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#94A3B8]">
                Routed via <code className="text-sky-300">apiClient</code>; Day 2 binds Supabase RLS.
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
