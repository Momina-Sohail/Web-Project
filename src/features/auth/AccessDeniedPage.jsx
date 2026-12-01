import { ShieldAlert, ArrowLeft, LogOut, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_META } from '../../constants/roles';
import { Badge } from '../../components/ui/Badge';

export function AccessDeniedPage({
  allowedRoles = [],
  attemptedPath = '',
  onReturnHome,
  onLogout,
}) {
  const { user, role } = useAuth();
  const currentRoleLabel = ROLE_META[role]?.label || role;
  const requiredLabels = allowedRoles.map((r) => ROLE_META[r]?.label || r);

  return (
    <section
      aria-labelledby="access-denied-heading"
      className="cf-page-enter mx-auto my-8 max-w-2xl rounded-2xl border border-red-500/35 bg-[#111827] p-6 shadow-2xl shadow-black/50 sm:p-8"
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400 ring-1 ring-red-500/30">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="rose">HTTP 403 · Access Denied</Badge>
            <Badge tone="slate">Current Role: {currentRoleLabel}</Badge>
          </div>
          <h2 id="access-denied-heading" className="text-xl font-bold tracking-tight text-[#F8FAFC]">
            You do not have permission to view this page
          </h2>
          <p className="text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
            Signed in as <strong className="text-[#F8FAFC]">{user?.name || 'Demo User'}</strong> (
            {user?.email || currentRoleLabel}).
            {attemptedPath ? (
              <>
                {' '}
                The route{' '}
                <code className="rounded bg-[#0D1220] px-1.5 py-0.5 font-mono text-red-300 ring-1 ring-red-500/20">
                  {attemptedPath}
                </code>{' '}
                is restricted
              </>
            ) : (
              ' This route is restricted'
            )}{' '}
            {requiredLabels.length > 0 ? `to: ${requiredLabels.join(' or ')}.` : 'to authorized roles.'}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4 text-xs text-[#94A3B8]">
        <p className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
          <Lock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          Demo Route Guard Notice (Not Production Security)
        </p>
        <p className="mt-1.5 leading-relaxed">
          This Access Denied boundary demonstrates ClientFlow&apos;s frontend role-based route protection. On Day 2, Supabase Auth JWTs and PostgreSQL Row-Level Security (RLS) enforce these boundaries on the server.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {onReturnHome && (
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to My {currentRoleLabel} Dashboard
          </button>
        )}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#0D1220] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#172033]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out &amp; Switch Account
          </button>
        )}
      </div>
    </section>
  );
}
