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
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validators';
import { normalizeError } from '../../services/errorHandler';
import { ErrorBanner } from '../../components/ui/StateViews';
import { ROLE_META } from '../../constants/roles';
import { DEMO_PASSWORD } from '../../data/mockData';

const REMEMBER_EMAIL_KEY = 'clientflow_remembered_email';

function loadRememberedEmail() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function LoginPage({ onOpenArchitecture, onLoginSuccess }) {
  const { login, demoUsers, authLoading } = useAuth();
  const initialRemembered = loadRememberedEmail();

  const [email, setEmail] = useState(
    initialRemembered || demoUsers[0]?.email || 'admin@clientflow.demo'
  );
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(initialRemembered));
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [selectedDemoRole, setSelectedDemoRole] = useState(demoUsers[0]?.role);

  async function submitCredentials(nextEmail, nextPassword) {
    setApiError(null);
    const check = validateLoginForm({ email: nextEmail, password: nextPassword });
    setFieldErrors(check.errors);
    if (!check.valid) return;

    try {
      if (typeof window !== 'undefined') {
        try {
          if (rememberMe) {
            window.localStorage.setItem(REMEMBER_EMAIL_KEY, nextEmail.trim());
          } else {
            window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
          }
        } catch {
          // Ignore storage restrictions
        }
      }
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#080B12] text-[#F8FAFC] lg:flex-row">
      {/* Subtle Ambient Background */}
      <div className="cf-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Left Brand & Value Panel */}
      <div className="relative z-10 flex flex-col justify-between border-b border-[rgba(148,163,184,0.12)] bg-[#0A0F1A]/90 px-6 py-8 backdrop-blur-sm lg:w-5/12 lg:border-b-0 lg:border-r lg:px-12 lg:py-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">ClientFlow</span>
              <p className="text-xs font-medium text-sky-400">
                B2B Client Onboarding &amp; SLA Triage
              </p>
            </div>
          </div>

          <div className="mt-10 max-w-md space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Day 1 Frontend · Day 2 Supabase RLS Ready
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Every Client. Every Milestone. Every Deadline. Under Control.
            </h1>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Replace scattered spreadsheets and ad-hoc support chats with structured 5-stage onboarding gates, deterministic SLA countdowns, and role-scoped workspaces.
            </p>

            <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827]/80 p-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  5-Stage Gate Control
                </div>
                <p className="mt-1 text-[11px] text-[#94A3B8]">
                  Sequential milestones &amp; Client UAT sign-off
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827]/80 p-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
                  <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  P1–P4 SLA Engine
                </div>
                <p className="mt-1 text-[11px] text-[#94A3B8]">
                  Live countdowns &amp; Tier 1–3 escalations
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827]/90 p-4 text-xs">
            <p className="font-semibold text-[#F8FAFC]">
              Demo Authentication Only — Not Production Security
            </p>
            <p className="mt-1 leading-relaxed text-[#94A3B8]">
              Sign-in executes locally through{' '}
              <code className="text-sky-300">POST /api/auth/login</code> mock middleware using browser{' '}
              <code className="text-sky-300">sessionStorage</code>. Day 2 integrates Supabase Auth JWTs and PostgreSQL RLS.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenArchitecture}
            className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400 transition-colors hover:text-sky-300"
          >
            <Network className="h-4 w-4" aria-hidden="true" />
            Inspect System Architecture (/architecture)
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="cf-modal-enter w-full max-w-md space-y-6 rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#111827]/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-md sm:p-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              Welcome to ClientFlow
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Sign in with your workspace credentials or choose a demo persona below.
            </p>
          </div>

          <ErrorBanner
            title={apiError?.title}
            message={apiError?.message}
            onDismiss={() => setApiError(null)}
          />

          {/* Demo Role Quick Fill */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <span>Quick-Fill Demo Role</span>
              <span className="inline-flex items-center gap-1 text-sky-400">
                <Info className="h-3 w-3" aria-hidden="true" /> Demo Mode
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
                    className={`rounded-xl border px-2.5 py-2 text-left text-xs transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/15 text-[#F8FAFC] ring-1 ring-indigo-500/40'
                        : 'border-[rgba(148,163,184,0.16)] bg-[#0D1220] text-[#94A3B8] hover:border-indigo-400/40 hover:text-white'
                    }`}
                  >
                    <p className="font-semibold text-[#F8FAFC]">
                      {ROLE_META[demo.role].shortLabel}
                    </p>
                    <p className="truncate text-[10px] text-[#94A3B8]">{demo.email}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2 text-[11px] text-[#94A3B8]">
              <span>Demo Password (all roles):</span>
              <code className="rounded-md bg-[#172033] px-2 py-0.5 font-mono font-semibold text-sky-300 ring-1 ring-white/10">
                {DEMO_PASSWORD}
              </code>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                Work Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 transition-colors focus:outline-none ${
                    fieldErrors.email
                      ? 'border-red-500/60 bg-red-500/10 focus:border-red-400'
                      : 'border-[rgba(148,163,184,0.2)] bg-[#0D1220] focus:border-indigo-500'
                  }`}
                  placeholder="name@company.com"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-400">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-9 text-xs text-[#F8FAFC] placeholder:text-slate-500 transition-colors focus:outline-none ${
                    fieldErrors.password
                      ? 'border-red-500/60 bg-red-500/10 focus:border-red-400'
                      : 'border-[rgba(148,163,184,0.2)] bg-[#0D1220] focus:border-indigo-500'
                  }`}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-red-400">{fieldErrors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#94A3B8]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-600 bg-[#0D1220] text-indigo-500 focus:ring-indigo-500"
                />
                Remember work email
              </label>
              <span className="text-[11px] text-slate-500">Demo sessionStorage</span>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-400 hover:to-indigo-500 active:scale-[0.99] disabled:opacity-60"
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

          <p className="text-center text-[11px] text-[#94A3B8]">
            Enter an unknown email or wrong password to verify centralized 401 error handling.
          </p>
        </div>
      </div>
    </div>
  );
}
