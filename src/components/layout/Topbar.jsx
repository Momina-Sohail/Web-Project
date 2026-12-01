import { Menu, Search, AlertTriangle, UserCheck, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_META } from '../../constants/roles';

export function Topbar({
  pageTitle,
  searchQuery,
  onSearchChange,
  onOpenMobile,
  atRiskOrBreachedCount,
  onNavigateTickets,
  onSwitchRole,
  onLogout,
}) {
  const { user, role, demoUsers } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-[#0B1F3A] sm:text-lg">
            {pageTitle}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {user?.organizationName
              ? `${user.organizationName} Portal`
              : 'Agency Delivery & Support Workspace'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets, clients..."
            className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {atRiskOrBreachedCount > 0 && (
          <button
            type="button"
            onClick={onNavigateTickets}
            className="hidden items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 sm:inline-flex"
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {atRiskOrBreachedCount} SLA Alert{atRiskOrBreachedCount > 1 ? 's' : ''}
            </span>
          </button>
        )}

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
          <UserCheck className="hidden h-3.5 w-3.5 text-blue-600 sm:block" aria-hidden="true" />
          <label htmlFor="role-switcher" className="sr-only">
            Switch demo role
          </label>
          <select
            id="role-switcher"
            value={role}
            onChange={(e) => onSwitchRole(e.target.value)}
            className="max-w-36 bg-transparent text-xs font-semibold text-[#0B1F3A] focus:outline-none sm:max-w-none"
          >
            {demoUsers.map((demo) => (
              <option key={demo.role} value={demo.role}>
                {ROLE_META[demo.role].label} ({demo.name})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Sign out to Login screen"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
