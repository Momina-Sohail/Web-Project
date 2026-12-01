export const API_ENDPOINTS = [
  {
    method: 'POST',
    path: '/api/auth/login',
    group: 'Auth',
    roles: 'Public',
    summary: 'Authenticate credentials via Supabase Auth and return a signed JWT with role and organization_id claims.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'GET',
    path: '/api/clients',
    group: 'Clients & Onboarding',
    roles: 'Admin, Agent, Client (own org)',
    summary: 'Fetch B2B client accounts, onboarding stages, and health metrics filtered by RLS organization scope.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'POST',
    path: '/api/onboarding',
    group: 'Clients & Onboarding',
    roles: 'Workspace Admin',
    summary: 'Provision a 5-stage onboarding pipeline and default milestone checklist for a newly signed client.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'PATCH',
    path: '/api/onboarding/:id/milestones',
    group: 'Clients & Onboarding',
    roles: 'Admin, Agent, Client (UAT gate)',
    summary: 'Update milestone state or submit Client UAT approval while enforcing sequential stage-gate validation.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'GET',
    path: '/api/tickets',
    group: 'Tickets & SLA',
    roles: 'Admin, Agent, Client (own org)',
    summary: 'Retrieve role-scoped tickets with priority/SLA filters; internal triage notes stripped for Client tokens.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'POST',
    path: '/api/tickets',
    group: 'Tickets & SLA',
    roles: 'Admin, Agent, Client',
    summary: 'Create a prioritized ticket (P1–P4) and stamp authoritative First Response and Resolution SLA deadlines.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'PATCH',
    path: '/api/tickets/:id/status',
    group: 'Tickets & SLA',
    roles: 'Admin, Agent (Client escalation)',
    summary: 'Transition ticket status, record first response, pause/resume SLA clock, or trigger Tier 2 escalation.',
    status: 'Planned (Day 2)',
  },
  {
    method: 'GET',
    path: '/api/tickets/:id/sla',
    group: 'Tickets & SLA',
    roles: 'Admin, Agent, Client (own org)',
    summary: 'Return server-calculated SLA countdown, paused duration, breach status, and escalation audit history.',
    status: 'Planned (Day 2)',
  },
];

export const SECURITY_BOUNDARIES = [
  {
    id: 'boundary-auth',
    number: '01',
    title: 'Authentication & Role-Based Route Guards',
    nowStatus: 'Frontend UX Guard Active',
    day2Status: 'Server JWT Guard Planned (Day 2)',
    currentBehavior:
      'AuthContext and PERMISSIONS (src/constants/roles.js) hide restricted views (/clients, /settings), internal notes, and Admin reassignment controls by role.',
    day2Plan:
      'Every /api/* endpoint verifies a signed Supabase JWT, checks role and organization_id claims server-side, and returns 401/403 on unauthorized requests.',
  },
  {
    id: 'boundary-env',
    number: '02',
    title: 'Environment Variable Isolation',
    nowStatus: 'Enforced in Repo',
    day2Status: 'Server Secrets Isolated on Vercel (Day 2)',
    currentBehavior:
      'Only .env.example placeholders are committed. .gitignore blocks .env* files, and src/config/env.js reads only public VITE_ variables safely.',
    day2Plan:
      'Privileged keys (SUPABASE_SERVICE_ROLE_KEY, webhook signing secrets) stay strictly in Vercel server-side env vars and are never bundled into Vite client JS.',
  },
  {
    id: 'boundary-rls',
    number: '03',
    title: 'Database Access Permissions & Supabase RLS',
    nowStatus: 'In-Memory Scoping Only',
    day2Status: 'PostgreSQL RLS Policies Planned (Day 2)',
    currentBehavior:
      'No live database exists yet. onboardingService.js and ticketService.js simulate tenant scoping on local mock arrays.',
    day2Plan:
      'PostgreSQL Row-Level Security isolates rows per organization_id and role claim, while column/view projections exclude internal_note from Client queries.',
  },
];

export const SLA_WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Ticket Created & Priority Stamped',
    detail: 'Priority (P1–P4) sets First Response (15m–8h) and Resolution (4h–72h) targets from createdAt.',
    runtime: 'Client-side now · Server-stamped Day 2',
  },
  {
    step: '2',
    title: 'Active Clock Phase & Pause Rule',
    detail: 'Tracks First Response until logged, then Resolution. Setting status to Waiting on Client pauses the SLA clock.',
    runtime: 'Client-side slaEngine.js',
  },
  {
    step: '3',
    title: 'Threshold Evaluation (<75% / ≥75% / >100%)',
    detail: 'Under 75% elapsed stays On Track; ≥75% triggers At Risk (Tier 1 lead alert); >100% triggers Breached.',
    runtime: 'Client-side slaEngine.js',
  },
  {
    step: '4',
    title: 'Escalation Tiers (T1 → T2 → T3)',
    detail: 'Breaches or unanswered P1 >15m escalate to Tier 2 (Admin); ≥2 breaches in 30 days trigger Tier 3 Account Risk Review.',
    runtime: 'UI state now · Cron/Webhooks Day 2',
  },
];

export const FREEMIUM_STACK = [
  {
    name: 'React 19 + Vite 8 + Tailwind v4',
    tier: 'Open Source (MIT)',
    phase: 'Implemented Now',
    role: 'Responsive SaaS frontend, client-side /architecture routing, RBAC UX guards, and pure SLA engine.',
  },
  {
    name: 'GitHub',
    tier: 'Free Tier',
    phase: 'Active Repository',
    role: 'Version control, pull request review workflow, and automated deployment triggers to Vercel.',
  },
  {
    name: 'Vercel',
    tier: 'Hobby (Free Tier)',
    phase: 'Deployment Ready',
    role: 'Global edge CDN for Vite static assets plus serverless /api/* functions and server env isolation on Day 2.',
  },
  {
    name: 'Supabase',
    tier: 'Free Tier (500 MB DB)',
    phase: 'Planned (Day 2)',
    role: 'Managed PostgreSQL, Supabase Auth (JWT claims), and database-enforced Row-Level Security (RLS).',
  },
];
