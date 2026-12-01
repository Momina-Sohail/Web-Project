import { useState } from 'react';
import {
  Layers,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Network,
  ShieldCheck,
  Loader2,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validators';
import { normalizeError } from '../../services/errorHandler';
import { ErrorBanner } from '../../components/ui/StateViews';
import { ROLE_META } from '../../constants/roles';
import { DEMO_PASSWORD } from '../../data/mockData';

export function LoginPage({ onOpenArchitecture, onLoginSuccess }) {
  const { login, demoUsers, authLoading } = useAuth();
  const [email, setEmail] = useState(demoUsers[0]?.email || 'admin@clientflow.demo');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [selectedDemoRole, setSelectedDemoRole] = useState(demoUsers[0]?.role);

  async function submitCredentials(nextEmail, nextPassword) {
    setApiError(null);
    const check = validateLoginForm({ email: nextEmail, password: nextPassword });
    setFieldErrors(check.errors);
    if (!check.valid) return;

    try {
      const user = await login({
        email: nextEmail,
        password: nextPassword,
      });
      onLoginSuccess?.(user);
    } catch (err) {
      setApiError(normalizeError(err));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitCredentials(email, password);
  }

  function handleQuickDemoSelect(demoUser) {
    setEmail(demoUser.email);
    setPassword(DEMO_PASSWORD);
    setSelectedDemoRole(demoUser.role);
    setFieldErrors({});
    setApiError(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left Brand & Architecture Panel */}
      <div className="flex flex-col justify-between bg-[#0B1F3A] px-6 py-8 text-white lg:w-5/12 lg:px-12 lg:py-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">ClientFlow</span>
              <p className="text-xs text-blue-200">B2B Onboarding &amp; SLA Triage</p>
            </div>
          </div>

          <div className="mt-10 max-w-md space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 ring-1 ring-blue-400/30">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Phase 3 Frontend · Day 2 Supabase Ready
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Predictable client onboarding and zero-surprise SLA triage.
            </h1>
            <p className="text-sm leading-relaxed text-blue-100/80">
              Role-scoped workspaces for Workspace Admins, Support Agents, and B2B Clients—complete with sequential stage gates and deterministic SLA countdowns.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#132D52] p-4 text-xs text-blue-100">
            <p className="font-semibold text-white">
              Demo Authentication Only — Not Production Security
            </p>
            <p className="mt-1 leading-relaxed text-blue-100/80">
              Sign-in runs locally via <code className="text-blue-200">POST /api/auth/login</code> mock middleware with browser <code className="text-blue-200">sessionStorage</code>. Day 2 replaces this with Supabase Auth JWTs and server-enforced RLS.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenArchitecture}
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-200 hover:text-white"
          >
            <Network className="h-4 w-4" aria-hidden="true" />
            Inspect System Architecture (/architecture)
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0B1F3A]">
              Sign in to ClientFlow
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter credentials or pick a demo role below to explore its dedicated dashboard.
            </p>
          </div>

          <ErrorBanner
            title={apiError?.title}
            message={apiError?.message}
            onDismiss={() => setApiError(null)}
          />

          {/* Demo Role Quick Fill */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Quick-Fill Demo Role</span>
              <span className="inline-flex items-center gap-1 text-blue-700">
                <Info className="h-3 w-3" aria-hidden="true" /> Demo Only
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demoUsers.map((demo) => {
                const isSelected = selectedDemoRole === demo.role;
                return (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleQuickDemoSelect(demo)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-[#0B1F3A] ring-1 ring-blue-600'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <p className="font-semibold">{ROLE_META[demo.role].shortLabel}</p>
                    <p className="truncate text-[10px] text-slate-500">{demo.email}</p>
                  </button>
                );
              })}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              <span className="font-semibold text-[#0B1F3A]">Demo Password (all roles):</span>{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-blue-700 ring-1 ring-slate-200">
                {DEMO_PASSWORD}
              </code>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-slate-700">
                Work Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full rounded-lg border py-2.5 pl-9 pr-3 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.email
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                      : 'border-slate-200 bg-white focus:border-blue-500'
                  }`}
                  placeholder="name@company.com"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full rounded-lg border py-2.5 pl-9 pr-9 text-xs text-slate-900 focus:outline-none ${
                    fieldErrors.password
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                      : 'border-slate-200 bg-white focus:border-blue-500'
                  }`}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#132D52] disabled:opacity-60"
            >
              {authLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-400">
            Demo Auth Only (not production security). Wrong email/password tests centralized 401 error handling.
          </p>
        </div>
      </div>
    </div>
  );
}
