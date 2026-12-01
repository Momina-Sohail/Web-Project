import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  AlertTriangle,
  UserCheck,
  LogOut,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_META } from '../../constants/roles';
import { Badge } from '../ui/Badge';

export function Topbar({
  pageTitle,
  activeTab,
  searchQuery,
  onSearchChange,
  onOpenMobile,
  atRiskOrBreachedCount,
  alertTickets = [],
  onSelectTicket,
  onNavigateTickets,
  onNavigateSla,
  onSwitchRole,
  onLogout,
}) {
  const { user, role, roleMeta, demoUsers } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const initials =
    user?.avatarInitials ||
    (user?.name || 'CF')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[rgba(148,163,184,0.14)] bg-[#0A0F1A]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile Trigger + Breadcrumb & Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] p-2 text-[#94A3B8] transition-colors hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden items-center gap-1.5 text-[11px] font-medium text-[#94A3B8] sm:flex">
            <span>ClientFlow</span>
            <ChevronRight className="h-3 w-3 text-slate-600" aria-hidden="true" />
            <span>{user?.organizationName || roleMeta?.label}</span>
            <ChevronRight className="h-3 w-3 text-slate-600" aria-hidden="true" />
            <span className="capitalize text-sky-400">{activeTab}</span>
          </div>
          <h1 className="truncate text-sm font-semibold tracking-tight text-[#F8FAFC] sm:text-base">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Search, SLA Notifications, Profile Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets, clients..."
            aria-label="Global search"
            className="w-52 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] py-1.5 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 transition-colors focus:w-64 focus:border-indigo-500 focus:bg-[#172033] focus:outline-none"
          />
        </div>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Open SLA notifications"
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] text-[#94A3B8] transition-colors hover:border-indigo-500/40 hover:text-white"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {atRiskOrBreachedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 font-mono text-[10px] font-bold text-white shadow-sm">
                {atRiskOrBreachedCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="cf-modal-enter absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#111827] shadow-2xl shadow-black/70">
              <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-4 py-3">
                <span className="text-xs font-semibold text-[#F8FAFC]">
                  SLA &amp; Escalation Alerts
                </span>
                <Badge tone={atRiskOrBreachedCount > 0 ? 'rose' : 'emerald'}>
                  {atRiskOrBreachedCount} Active
                </Badge>
              </div>
              <div className="max-h-72 divide-y divide-[rgba(148,163,184,0.1)] overflow-y-auto">
                {alertTickets.length === 0 ? (
                  <div className="p-5 text-center text-xs text-[#94A3B8]">
                    All visible tickets are currently within SLA thresholds.
                  </div>
                ) : (
                  alertTickets.slice(0, 5).map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => {
                        onSelectTicket?.(ticket.id);
                        onNavigateTickets?.();
                        setNotifOpen(false);
                      }}
                      className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#172033]"
                    >
                      <AlertTriangle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          ticket.sla.health === 'Breached'
                            ? 'text-red-400'
                            : 'text-amber-400'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-sky-400">
                            {ticket.id} · {ticket.priority}
                          </span>
                          <span
                            className={`text-[10px] font-semibold ${
                              ticket.sla.health === 'Breached'
                                ? 'text-red-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {ticket.sla.health}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-[#F8FAFC]">
                          {ticket.subject}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                          {ticket.clientName} · {ticket.sla.remainingLabel}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="flex items-center justify-between border-t border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-4 py-2.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateSla?.();
                    setNotifOpen(false);
                  }}
                  className="font-medium text-sky-400 hover:text-sky-300"
                >
                  Open SLA Monitor →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTickets?.();
                    setNotifOpen(false);
                  }}
                  className="font-medium text-indigo-400 hover:text-indigo-300"
                >
                  View Queue
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Demo Role Switcher (kept accessible for demo evaluators) */}
        <div className="hidden items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] px-2.5 py-1.5 lg:flex">
          <UserCheck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
          <label htmlFor="role-switcher" className="sr-only">
            Switch demo role
          </label>
          <select
            id="role-switcher"
            value={role}
            onChange={(e) => onSwitchRole(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#F8FAFC] focus:outline-none"
          >
            {demoUsers.map((demo) => (
              <option key={demo.role} value={demo.role}>
                {ROLE_META[demo.role].shortLabel}: {demo.name}
              </option>
            ))}
          </select>
        </div>

        {/* User Avatar & Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-label="Account menu"
            className="flex items-center gap-2.5 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#111827] py-1 pl-1.5 pr-2.5 transition-colors hover:border-indigo-500/40 hover:bg-[#172033]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 text-[11px] font-bold text-white">
              {initials}
            </span>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-none text-[#F8FAFC]">
                {user?.name || 'Demo User'}
              </p>
              <p className="mt-0.5 text-[10px] font-medium leading-none text-sky-400">
                {roleMeta?.shortLabel}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="cf-modal-enter absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#111827] shadow-2xl shadow-black/70">
              <div className="border-b border-[rgba(148,163,184,0.12)] bg-[#0D1220] px-4 py-3">
                <p className="text-xs font-semibold text-[#F8FAFC]">{user?.name}</p>
                <p className="truncate text-[11px] text-[#94A3B8]">{user?.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <Badge tone="indigo">
                    <ShieldCheck className="h-3 w-3" />
                    {roleMeta?.label}
                  </Badge>
                </div>
              </div>

              <div className="p-2">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Switch Demo Persona
                </p>
                {demoUsers.map((demo) => {
                  const active = demo.role === role;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      onClick={() => {
                        onSwitchRole(demo.role);
                        setProfileOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-indigo-500/15 font-semibold text-indigo-300'
                          : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
                      }`}
                    >
                      <span>{demo.name}</span>
                      <span className="text-[10px] text-slate-400">
                        {ROLE_META[demo.role].shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[rgba(148,163,184,0.12)] p-2">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/15"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
