import { useState } from 'react';
import {
  Layers,
  Server,
  KeyRound,
  Database,
  Cloud,
  ShieldCheck,
  Clock,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  CalendarClock,
  GitBranch,
  Cpu,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
  API_ENDPOINTS,
  FREEMIUM_STACK,
  SECURITY_BOUNDARIES,
  SLA_WORKFLOW_STEPS,
} from '../../constants/architectureSpec';

const METHOD_BADGE = {
  GET: 'blue',
  POST: 'emerald',
  PATCH: 'amber',
};

const ENDPOINT_GROUPS = ['All', 'Auth', 'Clients & Onboarding', 'Tickets & SLA'];

export function ArchitecturePage() {
  const [endpointGroup, setEndpointGroup] = useState('All');

  const filteredEndpoints =
    endpointGroup === 'All'
      ? API_ENDPOINTS
      : API_ENDPOINTS.filter((ep) => ep.group === endpointGroup);

  return (
    <div className="space-y-8">
      {/* Phase 1/2 vs Day 2 Boundary Banner */}
      <section
        aria-labelledby="arch-status-heading"
        className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-[#0D1220] via-[#111827] to-[#172033] p-6 shadow-xl shadow-black/30"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald">Implemented Day 1 Frontend</Badge>
              <Badge tone="amber">Planned Day 2 Backend &amp; Database RLS</Badge>
            </div>
            <h2 id="arch-status-heading" className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              ClientFlow System Architecture &amp; Day 2 Blueprint
            </h2>
            <p className="text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              ClientFlow currently operates as a React + Vite frontend backed by in-memory mock data and a deterministic client-side SLA engine. The REST API contract, Supabase JWT verification, and PostgreSQL Row-Level Security (RLS) documented below are{' '}
              <strong className="text-[#F8FAFC]">planned Day 2 milestones</strong>—not yet running on a live backend server.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-1 rounded-xl border border-[rgba(148,163,184,0.18)] bg-[#0D1220] p-4 text-xs">
            <span className="font-semibold text-[#94A3B8]">Public Route</span>
            <code className="font-mono text-sm font-bold text-sky-400">/architecture</code>
            <span className="text-[11px] text-slate-500">Spec: ARCHITECTURE.md</span>
          </div>
        </div>
      </section>

      {/* Visual 5-Layer Architecture Diagram */}
      <section aria-labelledby="visual-diagram-heading">
        <Card
          title={
            <span id="visual-diagram-heading">
              Visual System Architecture Diagram (5 Layers)
            </span>
          }
          subtitle="Clear separation between implemented Day 1 frontend modules and planned Day 2 backend, auth, and database layers"
          action={
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <Badge tone="emerald">Implemented Day 1</Badge>
              <Badge tone="amber">Planned Day 2</Badge>
            </div>
          }
        >
          {/* Layer 5: Hosting & Deployment Layer */}
          <div className="rounded-2xl border border-[rgba(148,163,184,0.16)] bg-[#0D1220] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                  5. Hosting &amp; Deployment Layer
                </h3>
              </div>
              <Badge tone="blue">GitHub + Vercel + Supabase Cloud</Badge>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F8FAFC]">GitHub</span>
                  <Badge tone="emerald">Active</Badge>
                </div>
                <p className="mt-1 text-[#94A3B8]">Source repository &amp; PR triggers to Vercel.</p>
              </div>
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F8FAFC]">Vercel Edge + Serverless</span>
                  <Badge tone="blue">Deploy Ready</Badge>
                </div>
                <p className="mt-1 text-[#94A3B8]">Serves Vite SPA bundle &amp; Day 2 `/api/*` handlers.</p>
              </div>
              <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F8FAFC]">Supabase Cloud</span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[#94A3B8]">Hosted Auth, PostgreSQL &amp; RLS enforcement.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center py-2 text-[10px] font-mono text-sky-400" aria-hidden="true">
            <ArrowDown className="h-5 w-5" />
          </div>

          {/* Core 4-Column Horizontal Flow on Desktop, Vertical on Mobile */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
            {/* 1. Frontend Layer */}
            <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    <Layers className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    1. Frontend
                  </span>
                  <Badge tone="emerald">Day 1 Live</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-emerald-300">
                  React 19 + Vite 8 + Tailwind v4
                </p>
                <ul className="mt-3 space-y-2 text-xs text-[#94A3B8]">
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2">
                    <strong className="text-[#F8FAFC]">Role-Aware UI:</strong> Admin, Agent &amp; Client views
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2">
                    <strong className="text-[#F8FAFC]">UX Guards:</strong> <code className="text-sky-300">AuthContext</code> + <code className="text-sky-300">PERMISSIONS</code>
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2">
                    <strong className="text-[#F8FAFC]">SLA Engine:</strong> <code className="text-sky-300">slaEngine.js</code> (client-side)
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2">
                    <strong className="text-[#F8FAFC]">State:</strong> In-memory <code className="text-sky-300">mockData.js</code>
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-emerald-300">
                <span>Calls Service Adapters</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* 2. Service / API Layer */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-amber-500/45 bg-amber-500/[0.05] p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    <Server className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    2. Service / API
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-amber-300">
                  Adapter Boundary → Vercel /api/*
                </p>
                <ul className="mt-3 space-y-2 font-mono text-[11px] text-[#94A3B8]">
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2 text-sky-300">
                    POST /api/auth/login
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2 text-sky-300">
                    GET /api/clients
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2 text-sky-300">
                    POST /api/onboarding &amp; PATCH
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] px-3 py-2 text-sky-300">
                    /api/tickets &amp; /sla
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-amber-300">
                <span>Verifies JWT Claims</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* 3. Authentication Layer */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-amber-500/45 bg-[#0D1220] p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    <KeyRound className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                    3. Authentication
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-indigo-300">
                  Supabase Auth &amp; JWT Claims
                </p>
                <ul className="mt-3 space-y-2 text-xs text-[#94A3B8]">
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    Signed JWT tokens with <code className="text-sky-300">role</code> &amp; <code className="text-sky-300">organization_id</code>
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    Replaces Day 1 demo switcher in <code className="text-sky-300">authService.js</code>
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    Server <code className="text-sky-300">SERVICE_ROLE_KEY</code> isolated from Vite
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-indigo-300">
                <span>Passes Claims to RLS</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* 4. Database Layer */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-amber-500/45 bg-[#0D1220] p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    <Database className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    4. Database
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-sky-300">
                  Supabase PostgreSQL + RLS
                </p>
                <ul className="mt-3 space-y-2 text-xs text-[#94A3B8]">
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    <strong className="text-[#F8FAFC]">Tables:</strong> <code className="text-sky-300">clients</code>, <code className="text-sky-300">milestones</code>, <code className="text-sky-300">tickets</code>, <code className="text-sky-300">sla_events</code>
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    <strong className="text-[#F8FAFC]">RLS Policy:</strong> Tenant isolation via <code className="text-sky-300">organization_id</code>
                  </li>
                  <li className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#111827] px-3 py-2">
                    <strong className="text-[#F8FAFC]">Projection:</strong> Strips <code className="text-sky-300">internal_note</code> for Clients
                  </li>
                </ul>
              </div>
              <div className="mt-3 text-right text-[11px] font-semibold text-[#94A3B8]">
                Database Security Boundary
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Section 1: Frontend Architecture */}
      <section aria-labelledby="frontend-arch-heading">
        <Card
          title={
            <span id="frontend-arch-heading" className="inline-flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              1. Frontend Architecture (React + Vite) — Implemented
            </span>
          }
          subtitle="Modular feature-first UI decoupled from persistence via src/services/* adapters"
          action={<Badge tone="emerald">Live in Browser</Badge>}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4 text-xs">
              <h4 className="font-semibold text-[#F8FAFC]">Presentation &amp; Routing</h4>
              <p className="mt-1.5 leading-relaxed text-[#94A3B8]">
                Built with React 19, Vite 8, and Tailwind CSS v4. <code className="text-sky-300">src/App.jsx</code> syncs tab state with browser paths (<code className="text-sky-300">/architecture</code>, <code className="text-sky-300">/onboarding</code>, <code className="text-sky-300">/tickets</code>) inside <code className="text-sky-300">AppShell</code>.
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4 text-xs">
              <h4 className="font-semibold text-[#F8FAFC]">Service Adapter Boundary</h4>
              <p className="mt-1.5 leading-relaxed text-[#94A3B8]">
                Pages never query Supabase directly. All operations flow through <code className="text-sky-300">authService.js</code>, <code className="text-sky-300">onboardingService.js</code>, <code className="text-sky-300">ticketService.js</code>, and <code className="text-sky-300">supabaseClient.js</code>.
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4 text-xs">
              <h4 className="font-semibold text-[#F8FAFC]">Deterministic Business Rules</h4>
              <p className="mt-1.5 leading-relaxed text-[#94A3B8]">
                <code className="text-sky-300">slaRules.js</code>, <code className="text-sky-300">slaEngine.js</code>, and <code className="text-sky-300">canCompleteMilestone()</code> execute P1–P4 SLA math and 5-stage onboarding gate checks identically across views.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Section 2: Planned Day 2 API Endpoints */}
      <section aria-labelledby="api-contract-heading">
        <Card
          title={
            <span id="api-contract-heading" className="inline-flex items-center gap-2">
              <Server className="h-4 w-4 text-amber-400" aria-hidden="true" />
              2. Planned Day 2 REST API Endpoints
            </span>
          }
          subtitle="Designed contract for Day 2 Vercel Serverless / Edge API routes — NOT yet implemented"
          action={
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter API endpoints by domain">
              {ENDPOINT_GROUPS.map((group) => {
                const active = endpointGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEndpointGroup(group)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-indigo-500 text-white'
                        : 'border border-[rgba(148,163,184,0.18)] bg-[#0D1220] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          }
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[rgba(148,163,184,0.12)] text-left text-xs">
              <thead className="bg-[#0D1220] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Method</th>
                  <th scope="col" className="px-5 py-3.5">Endpoint Path</th>
                  <th scope="col" className="px-5 py-3.5">Authorized Roles</th>
                  <th scope="col" className="px-5 py-3.5">Responsibility</th>
                  <th scope="col" className="px-5 py-3.5">Implementation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(148,163,184,0.08)]">
                {filteredEndpoints.map((ep) => (
                  <tr key={`${ep.method}-${ep.path}`} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <Badge tone={METHOD_BADGE[ep.method] || 'slate'}>{ep.method}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-sky-400">
                      {ep.path}
                    </td>
                    <td className="px-5 py-3.5 text-[#F8FAFC]">{ep.roles}</td>
                    <td className="max-w-md px-5 py-3.5 leading-relaxed text-[#94A3B8]">
                      {ep.summary}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="amber">
                        <CalendarClock className="h-3 w-3" aria-hidden="true" />
                        {ep.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Section 3: Three Security Boundaries */}
      <section aria-labelledby="security-boundaries-heading">
        <div className="mb-3">
          <h3 id="security-boundaries-heading" className="inline-flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
            <ShieldCheck className="h-5 w-5 text-sky-400" aria-hidden="true" />
            3. Three Security Boundaries
          </h3>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Clear separation between current frontend UX guards and planned Day 2 server &amp; database enforcement
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {SECURITY_BOUNDARIES.map((b) => (
            <Card key={b.id} className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-indigo-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                    Boundary {b.number}
                  </span>
                  <Badge tone="blue">{b.nowStatus}</Badge>
                </div>
                <h4 className="text-sm font-bold text-[#F8FAFC]">{b.title}</h4>
                <div className="rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Current (Frontend Only)
                  </p>
                  <p className="mt-1 leading-relaxed text-[#94A3B8]">{b.currentBehavior}</p>
                </div>
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-amber-300">
                    <CalendarClock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    {b.day2Status}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#94A3B8]">{b.day2Plan}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 4: SLA Calculation & Escalation Workflow */}
      <section aria-labelledby="sla-workflow-heading">
        <Card
          title={
            <span id="sla-workflow-heading" className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-sky-400" aria-hidden="true" />
              4. SLA Calculation &amp; Escalation Workflow
            </span>
          }
          subtitle="Pure client-side rule engine runs live today; background escalation jobs & GET /api/tickets/:id/sla arrive on Day 2"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {SLA_WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 font-mono text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                      {item.step}
                    </span>
                    <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-sky-500/25">
                      {item.runtime}
                    </span>
                  </div>
                  <h4 className="mt-3 text-xs font-bold text-[#F8FAFC]">{item.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Section 5: Freemium Stack */}
      <section aria-labelledby="freemium-stack-heading">
        <Card
          title={
            <span id="freemium-stack-heading" className="inline-flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-indigo-400" aria-hidden="true" />
              5. Freemium Infrastructure Stack
            </span>
          }
          subtitle="Zero-cost MVP deployment path across GitHub, Vercel, React + Vite, and Supabase"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FREEMIUM_STACK.map((tech) => (
              <div
                key={tech.name}
                className="cf-card-interactive rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#0D1220] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-sky-400">{tech.tier}</span>
                  <Badge tone={tech.phase.includes('Planned') ? 'amber' : 'emerald'}>
                    {tech.phase}
                  </Badge>
                </div>
                <h4 className="mt-2.5 text-sm font-bold text-[#F8FAFC]">{tech.name}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">{tech.role}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
