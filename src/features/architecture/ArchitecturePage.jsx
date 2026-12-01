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
        className="rounded-xl border border-blue-200 bg-linear-to-r from-[#0B1F3A] to-[#132D52] p-6 text-white shadow-sm"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                Frontend Implemented (Phase 1 &amp; 2)
              </span>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-400/30">
                Backend &amp; RLS Planned (Day 2)
              </span>
            </div>
            <h2 id="arch-status-heading" className="text-xl font-bold tracking-tight">
              ClientFlow System Architecture &amp; Day 2 Blueprint
            </h2>
            <p className="text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              ClientFlow currently operates as a React + Vite frontend backed by in-memory mock data and a deterministic client-side SLA engine. The REST API contract, Supabase JWT verification, and PostgreSQL Row-Level Security (RLS) documented below are <strong>planned Day 2 milestones</strong>—not yet running on a backend server.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 rounded-lg bg-white/10 p-3.5 text-xs">
            <span className="font-semibold text-blue-100">Route</span>
            <code className="font-mono text-sm font-bold text-white">/architecture</code>
            <span className="text-[11px] text-blue-200/80">Spec: ARCHITECTURE.md</span>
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
          subtitle="Clear separation between active frontend modules and planned Day 2 backend, auth, and database layers"
          action={
            <div className="flex items-center gap-2 text-[11px]">
              <Badge tone="emerald">Implemented Now</Badge>
              <Badge tone="amber">Planned (Day 2)</Badge>
            </div>
          }
        >
          {/* External Hosting Layer */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                  1. External Hosting &amp; CI/CD Layer (Freemium Stack)
                </h3>
              </div>
              <Badge tone="blue">GitHub + Vercel + Supabase Cloud</Badge>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0B1F3A]">GitHub</span>
                  <Badge tone="emerald">Active</Badge>
                </div>
                <p className="mt-1 text-slate-600">Source repository &amp; PR triggers to Vercel.</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0B1F3A]">Vercel Edge + Serverless</span>
                  <Badge tone="blue">Deploy Ready</Badge>
                </div>
                <p className="mt-1 text-slate-600">Serves Vite SPA bundle &amp; Day 2 `/api/*` handlers.</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0B1F3A]">Supabase Cloud</span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-slate-600">Hosted Auth, PostgreSQL &amp; RLS enforcement.</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center py-2" aria-hidden="true">
            <ArrowDown className="h-5 w-5 text-blue-600" />
          </div>

          {/* Core 4-Column Horizontal Flow on Desktop, Vertical on Mobile */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
            {/* Frontend Layer */}
            <div className="flex flex-col justify-between rounded-xl border-2 border-blue-500 bg-blue-50/40 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    2. Frontend Layer
                  </span>
                  <Badge tone="emerald">Live Now</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-blue-800">
                  React 19 + Vite 8 + Tailwind v4
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li className="rounded-md border border-blue-100 bg-white px-2.5 py-1.5">
                    <strong>Role-Aware UI:</strong> Admin, Agent &amp; Client views
                  </li>
                  <li className="rounded-md border border-blue-100 bg-white px-2.5 py-1.5">
                    <strong>UX Route Guards:</strong> <code className="text-[11px]">AuthContext</code> + <code className="text-[11px]">PERMISSIONS</code>
                  </li>
                  <li className="rounded-md border border-blue-100 bg-white px-2.5 py-1.5">
                    <strong>Service Adapters:</strong> <code className="text-[11px]">src/services/*</code> + <code className="text-[11px]">slaEngine.js</code>
                  </li>
                  <li className="rounded-md border border-blue-100 bg-white px-2.5 py-1.5">
                    <strong>Active Data:</strong> In-memory <code className="text-[11px]">mockData.js</code>
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-blue-700">
                <span>Day 2 Cutover via Service Layer</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* API Layer */}
            <div className="flex flex-col justify-between rounded-xl border border-dashed border-amber-400 bg-amber-50/30 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    <Server className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    3. API Layer
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-amber-800">
                  Vercel Serverless / Edge Functions
                </p>
                <ul className="mt-3 space-y-2 font-mono text-[11px] text-slate-700">
                  <li className="rounded-md border border-amber-200/80 bg-white px-2.5 py-1.5">
                    POST /api/auth/login
                  </li>
                  <li className="rounded-md border border-amber-200/80 bg-white px-2.5 py-1.5">
                    GET /api/clients
                  </li>
                  <li className="rounded-md border border-amber-200/80 bg-white px-2.5 py-1.5">
                    POST /api/onboarding &amp; PATCH milestones
                  </li>
                  <li className="rounded-md border border-amber-200/80 bg-white px-2.5 py-1.5">
                    GET/POST /api/tickets, PATCH status, GET sla
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-slate-600">
                <span>Verifies JWT &amp; Calls DB</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* Authentication Layer */}
            <div className="flex flex-col justify-between rounded-xl border border-dashed border-amber-400 bg-slate-50 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    <KeyRound className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    4. Auth Layer
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-600">
                  Supabase Auth &amp; JWT Claims
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    Signed JWT access tokens with <code className="text-[11px]">role</code> &amp; <code className="text-[11px]">organization_id</code>
                  </li>
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    Replaces Phase 1–2 demo role switcher in <code className="text-[11px]">authService.js</code>
                  </li>
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    Server-only <code className="text-[11px]">SERVICE_ROLE_KEY</code> isolated from browser
                  </li>
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-semibold text-slate-600">
                <span>Passes Claims to RLS</span>
                <ArrowRight className="hidden h-3.5 w-3.5 xl:inline" aria-hidden="true" />
              </div>
            </div>

            {/* Database Layer */}
            <div className="flex flex-col justify-between rounded-xl border border-dashed border-amber-400 bg-slate-50 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    <Database className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                    5. Database Layer
                  </span>
                  <Badge tone="amber">Planned Day 2</Badge>
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-600">
                  Supabase PostgreSQL + RLS
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    <strong>Tables:</strong> <code className="text-[11px]">clients</code>, <code className="text-[11px]">milestones</code>, <code className="text-[11px]">tickets</code>, <code className="text-[11px]">sla_events</code>
                  </li>
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    <strong>RLS Policy:</strong> Tenant isolation via <code className="text-[11px]">organization_id</code>
                  </li>
                  <li className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5">
                    <strong>Projection:</strong> Strips <code className="text-[11px]">internal_note</code> for Client role
                  </li>
                </ul>
              </div>
              <div className="mt-3 text-right text-[11px] font-semibold text-slate-500">
                Defense-in-Depth Persistence
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Section 1: Frontend Architecture (React + Vite) */}
      <section aria-labelledby="frontend-arch-heading">
        <Card
          title={
            <span id="frontend-arch-heading" className="inline-flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-600" aria-hidden="true" />
              1. Frontend Architecture (React + Vite) — Implemented
            </span>
          }
          subtitle="Modular feature-first UI decoupled from persistence via src/services/* adapters"
          action={<Badge tone="emerald">Live in Browser</Badge>}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-xs">
              <h4 className="font-semibold text-[#0B1F3A]">Presentation &amp; Routing</h4>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                Built with React 19, Vite 8, and Tailwind CSS v4. <code className="text-blue-700">src/App.jsx</code> syncs tab state with browser paths (<code className="text-blue-700">/architecture</code>, <code className="text-blue-700">/onboarding</code>, <code className="text-blue-700">/tickets</code>) and enforces responsive layout via <code className="text-blue-700">AppShell</code>.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-xs">
              <h4 className="font-semibold text-[#0B1F3A]">Service Adapter Boundary</h4>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                Pages never query Supabase directly. All operations flow through <code className="text-blue-700">authService.js</code>, <code className="text-blue-700">onboardingService.js</code>, <code className="text-blue-700">ticketService.js</code>, and <code className="text-blue-700">supabaseClient.js</code> for zero-rewrite Day 2 cutover.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-xs">
              <h4 className="font-semibold text-[#0B1F3A]">Deterministic Business Rules</h4>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                <code className="text-blue-700">slaRules.js</code>, <code className="text-blue-700">slaEngine.js</code>, and <code className="text-blue-700">canCompleteMilestone()</code> execute P1–P4 SLA math and 5-stage onboarding gate checks identically in UI and future backend services.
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
              <Server className="h-4 w-4 text-amber-600" aria-hidden="true" />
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
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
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
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Method</th>
                  <th scope="col" className="px-5 py-3.5">Endpoint Path</th>
                  <th scope="col" className="px-5 py-3.5">Authorized Roles</th>
                  <th scope="col" className="px-5 py-3.5">Responsibility</th>
                  <th scope="col" className="px-5 py-3.5">Implementation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredEndpoints.map((ep) => (
                  <tr key={`${ep.method}-${ep.path}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Badge tone={METHOD_BADGE[ep.method] || 'slate'}>{ep.method}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#0B1F3A]">
                      {ep.path}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{ep.roles}</td>
                    <td className="max-w-md px-5 py-3.5 leading-relaxed text-slate-600">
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
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 id="security-boundaries-heading" className="inline-flex items-center gap-2 text-base font-bold text-[#0B1F3A]">
              <ShieldCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
              3. Three Security Boundaries
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Clear separation between current frontend UX guards and planned Day 2 server &amp; database enforcement
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {SECURITY_BOUNDARIES.map((b) => (
            <Card key={b.id} className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-xs font-bold text-white">
                    Boundary {b.number}
                  </span>
                  <Badge tone="blue">{b.nowStatus}</Badge>
                </div>
                <h4 className="text-sm font-bold text-[#0B1F3A]">{b.title}</h4>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    Current (Frontend Only)
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600">{b.currentBehavior}</p>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-amber-900">
                    <CalendarClock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    {b.day2Status}
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-700">{b.day2Plan}</p>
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
              <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
              4. SLA Calculation &amp; Escalation Workflow
            </span>
          }
          subtitle="Pure client-side rule engine runs live today; background escalation jobs & GET /api/tickets/:id/sla arrive on Day 2"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {SLA_WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1F3A] text-xs font-bold text-white">
                      {item.step}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {item.runtime}
                    </span>
                  </div>
                  <h4 className="mt-3 text-xs font-bold text-[#0B1F3A]">{item.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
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
              <GitBranch className="h-4 w-4 text-blue-600" aria-hidden="true" />
              5. Freemium Infrastructure Stack
            </span>
          }
          subtitle="Zero-cost MVP deployment path across GitHub, Vercel, React + Vite, and Supabase"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FREEMIUM_STACK.map((tech) => (
              <div
                key={tech.name}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-700">{tech.tier}</span>
                  <Badge tone={tech.phase.includes('Planned') ? 'amber' : 'emerald'}>
                    {tech.phase}
                  </Badge>
                </div>
                <h4 className="mt-2 text-sm font-bold text-[#0B1F3A]">{tech.name}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tech.role}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
