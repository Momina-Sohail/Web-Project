# ClientFlow

**B2B Client Onboarding & SLA Ticket Triage Platform** for software houses, digital agencies, and B2B service businesses.

ClientFlow unifies structured client onboarding pipelines with deterministic Service Level Agreement (SLA) ticket triage—eliminating scattered spreadsheets, missed handoffs, and silent SLA breaches across delivery and support teams.

---

## 1. Problem Statement & Scope

### Problem Statement
Software houses and B2B service providers frequently lose client trust during the transition from sales close to live delivery and ongoing support:
- **Fragmented onboarding**: Kickoff checklists, environment provisioning, UAT sign-offs, and handover tasks live in disconnected docs, emails, and chat threads—leaving clients unsure of progress and delivery leads unaware of blockers.
- **Opaque SLA compliance**: Support requests arrive without clear priority classification, response/resolution deadlines, or automated escalation paths, leading to breached contractual SLAs.
- **Missing role boundaries**: Clients, frontline support agents, and workspace administrators lack tailored views showing only the actions, milestones, and metrics relevant to their responsibilities.

### Phase 1 Scope (Current Release)
Phase 1 establishes the **frontend architecture, domain modeling, business rules, and interactive SaaS UI** using React, Vite, and Tailwind CSS:
- Complete modular project structure organized around clean service/repository boundaries ready for Day 2 Supabase integration.
- Role-aware interactive workspace with live role switching (**Workspace Admin**, **Support Agent**, **Client**) backed by deterministic mock data and an in-browser SLA rule engine.
- End-to-end UI workflows for Executive Overview, Client Onboarding Milestones, SLA Ticket Triage, Client Directory, SLA & Business Rules Reference, and Day 2 Supabase Readiness Settings.
- **Out of Scope for Phase 1**: Live backend persistence, database migrations, authentication endpoints, email/webhook dispatch, and real-time subscriptions (scheduled for Day 2 with Supabase).

---

## 2. User Roles

ClientFlow enforces clear separation of duties across three primary B2B roles:

| Role | Primary Responsibility | Access Scope |
| :--- | :--- | :--- |
| **Workspace Admin** | Oversees agency-wide onboarding health, configures SLA & escalation policies, manages team assignments, and resolves escalated tickets. | Full access across all client accounts, onboarding pipelines, ticket queues, SLA policy settings, and team capacity. |
| **Support Agent** | Triages incoming tickets, logs first responses, investigates & resolves technical issues, updates onboarding technical tasks, and monitors approaching SLA deadlines. | Assigned client accounts, full triage queue for assigned/unclaimed tickets, milestone task updates, and internal triage notes. |
| **Client** | Tracks their organization's onboarding milestones, provides required assets/approvals, submits prioritized support tickets, and monitors live SLA countdowns. | Scoped strictly to their own organization's onboarding milestones, submitted tickets, and public status updates (no internal agency notes or other clients' data). |

---

## 3. Main Workflows by Role

### Workspace Admin Workflows
1. **Monitor Agency Health**: Review KPI cards on the Dashboard (Active Onboardings, SLA Compliance %, At-Risk/Breached Tickets, Open Escalations) to spot bottlenecks across accounts.
2. **Govern Onboarding Pipelines**: Create or audit client onboarding tracks, assign implementation/support owners, unblock stalled milestones, and verify formal sign-off before transitioning a client to steady-state support.
3. **Manage Escalations & Reassignments**: Review Tier-1/Tier-2 escalated tickets, reassign workload across Support Agents, and approve priority overrides when business impact changes.
4. **Audit SLA Rules & Readiness**: Inspect contractual SLA matrices, escalation thresholds, and Day 2 Supabase configuration health.

### Support Agent Workflows
1. **Triage Incoming Queue**: Filter tickets by SLA health (`Breached`, `At Risk`, `On Track`) and priority (`P1`–`P4`), claim unassigned tickets, and verify severity classification.
2. **Meet First-Response & Resolution SLAs**: Log an initial client-facing response before the First Response Deadline, move tickets from `Open` → `In Progress` → `Waiting on Client` → `Resolved`, and track remaining SLA budget in real time.
3. **Collaborate on Onboarding Handoff**: Complete technical setup milestones (e.g., staging deployment, SSO/API credential verification) and flag `Blocked` milestones requiring client action.
4. **Escalate Complex Incidents**: Trigger manual escalation or respond to automated SLA-warning triggers when a ticket requires senior engineering or Admin intervention.

### Client Workflows
1. **Track Onboarding Progress**: View the step-by-step milestone roadmap (Discovery & Kickoff → Environment Setup → Integration & Data Migration → UAT & Sign-Off → Go-Live), completion percentage, and upcoming due dates.
2. **Complete Client Action Items & Approvals**: Review milestones awaiting client input or UAT sign-off and submit confirmation to advance the project gate.
3. **Submit & Track Support Tickets**: Create structured support tickets with clear priority selection (`P1 Critical` through `P4 Low`), category, and impact summary, then monitor live response/resolution status and SLA commitments.

---

## 4. Business Rules

### 4.1 Onboarding Milestones
Every B2B client onboarding follows a standardized **5-Stage Gate Model**:

| Stage | Standard Milestones | Owner | Gate / Completion Rule |
| :--- | :--- | :--- | :--- |
| **1. Discovery & Kickoff** | Contract & Scope Handover, Kickoff Call Completed, Technical Requirements Signed Off | Workspace Admin / Client | All kickoff artifacts recorded; client stakeholders confirmed. |
| **2. Environment & Access** | Workspace Provisioned, SSO & RBAC Configured, API Keys / Sandbox Access Verified | Support Agent | Smoke check passed; security checklist verified before data import. |
| **3. Integration & Build** | Core Configuration / Custom Modules, Data Migration Dry Run, Webhook & Notification Test | Support Agent | Dry run variance = 0 critical errors. |
| **4. UAT & Sign-Off** | Client UAT Execution, Defect Triage & Fix Verification, Formal UAT Acceptance | Client + Support Agent | **Hard Gate**: Requires explicit Client approval (`Approved`) and zero open `P1`/`P2` onboarding blockers. |
| **5. Production Go-Live** | Production Cutover, Hypercare Monitoring (7 Days), Handover to Steady-State Support | Workspace Admin | Client enters `Active Support` status once hypercare completes cleanly. |

**Milestone Status Rules:**
- Allowed states: `Pending`, `In Progress`, `Awaiting Client`, `Blocked`, `Completed`.
- **Sequential Gate Rule**: Stage `N+1` cannot move to `Completed` while a blocking prerequisite in Stage `N` remains `Pending` or `Blocked`.
- **Overdue Flag**: Any non-completed milestone past its target due date is automatically flagged `Overdue` on the Admin and Agent dashboards.
- **SLA Pause Exemption**: Onboarding milestone delays caused by `Awaiting Client` do not penalize agency delivery metrics.

### 4.2 Ticket Priorities
All support tickets are classified into four deterministic priority tiers based on business impact and urgency:

| Priority | Label | Definition & Examples |
| :--- | :--- | :--- |
| **P1** | **Critical** | Production system down, complete service outage, data loss risk, or security incident affecting all users with no workaround. |
| **P2** | **High** | Major feature severely degraded, critical workflow blocked for multiple users, or time-sensitive onboarding blocker with partial workaround. |
| **P3** | **Normal** | Standard functional bug, single-user issue, configuration assistance, or non-blocking integration question. |
| **P4** | **Low** | Minor UI cosmetic issue, general how-to inquiry, documentation clarification, or enhancement request. |

### 4.3 SLA Deadlines
SLA timers start at ticket creation (`createdAt`) and measure both **First Response SLA** and **Resolution SLA**:

| Priority | First Response Target | Resolution Target | Coverage Window |
| :--- | :--- | :--- | :--- |
| **P1 — Critical** | **15 minutes** | **4 hours** | 24×7 |
| **P2 — High** | **1 hour** | **8 hours** | Business Hours (extended for active Go-Live) |
| **P3 — Normal** | **4 hours** | **24 hours** | Business Hours |
| **P4 — Low** | **8 hours** | **72 hours** | Business Hours |

**SLA Calculation Rules (`src/services/slaEngine.js`):**
- **At-Risk Threshold**: A ticket transitions to `At Risk` when **≥ 75%** of the active SLA window has elapsed (i.e., ≤ 25% time remaining) without meeting the target milestone.
- **Breached State**: A ticket transitions to `Breached` when elapsed time exceeds **100%** of the First Response target (if `firstRespondedAt` is null) or Resolution target (if not `Resolved`/`Closed`).
- **Clock Pause (`Waiting on Client`)**: When ticket status is `Waiting on Client`, the SLA countdown pauses until the client replies or the ticket is returned to `In Progress`.
- **Priority Upgrade Rule**: Upgrading a ticket (e.g., `P3` → `P1`) recalculates deadlines against the stricter priority tier using original `createdAt` or triggers an immediate breach check.

### 4.4 Escalations
Escalations protect high-priority accounts and ensure breached or stalling tickets receive immediate leadership attention:

| Escalation Tier | Trigger Condition | Automated / Required Action |
| :--- | :--- | :--- |
| **Tier 1 — Team Lead / Senior Agent Alert** | Ticket reaches **75% SLA elapsed (`At Risk`)** with no response or stalled `In Progress`, OR `P2` unassigned for > 30 mins. | Highlight in Triage Queue, flag SLA Warning badge, notify assigned Support Agent & lead. |
| **Tier 2 — Workspace Admin Escalation** | Ticket reaches **100% SLA elapsed (`Breached`)**, OR `P1` has no first response within **15 mins**, OR ticket is manually escalated by Agent/Client. | Ticket flagged `Escalated (Tier 2)`, surfaces in Admin Escalation Spotlight, requires Admin acknowledgment & root-cause note. |
| **Tier 3 — Executive / Account Risk Review** | **≥ 2 SLA breaches** for the same client within 30 days, OR a `P1` remains unresolved past **4 hours**. | Client account health score downgraded to `At Risk`; Admin schedules post-incident review. |

---

## 5. Application Features

1. **Role-Aware SaaS Shell & Live Role Switcher**
   - Clean navy-blue sidebar navigation (`#0B1F3A`), white content surface, and subtle blue accents (`#2563EB` / `#EFF6FF`).
   - Instant header role switcher allowing stakeholders to preview **Workspace Admin**, **Support Agent**, and **Client** views without backend auth in Phase 1.
2. **Executive & Operational Dashboard**
   - KPI summary cards (Active Onboardings, SLA Compliance Rate, Tickets At Risk / Breached, Active Escalations).
   - Live SLA Triage Spotlight, Onboarding Stage Progress overview, and recent workspace activity feed.
3. **Client Onboarding Milestone Tracker**
   - Multi-client onboarding pipeline cards and detailed 5-stage milestone checklist.
   - Interactive status updates, Client UAT Sign-Off gate enforcement, blocker indicators, and live completion percentage bars.
4. **SLA Ticket Triage & Countdown Queue**
   - Filterable and searchable ticket table by Priority (`P1`–`P4`), Status, and SLA Health (`Breached`, `At Risk`, `On Track`, `Paused`).
   - Slide-over / detail triage panel showing live SLA First-Response & Resolution gauges, escalation tier controls, agent assignment, status transitions, and New Ticket submission modal.
5. **Client Accounts Directory**
   - Overview of B2B client organizations, contract tiers, assigned delivery/support owners, onboarding completion, open ticket counts, and account health status.
6. **SLA Policies & Business Rules Reference**
   - Dedicated interactive view documenting the exact SLA matrix, priority definitions, escalation tiers, and onboarding gate rules for internal alignment and client transparency.
7. **System Architecture Blueprint (`/architecture` & `ARCHITECTURE.md`)**
   - Visualizes the 5-layer architecture (Hosting, Frontend, Planned API, Planned Auth, Planned Database), planned `/api/*` endpoints, 3 security boundaries, SLA escalation workflow, and freemium stack. See [ARCHITECTURE.md](./ARCHITECTURE.md).
8. **Day 2 Supabase Readiness & Security Panel**
   - Live configuration status check (`isSupabaseConfigured()`), environment variable checklist (`.env.example`), role permissions matrix, and Day 2 integration roadmap.

---

## 6. Project Structure

```text
Intratech_Web/
├── .env.example                 # Safe placeholder env template for Day 2 Supabase keys
├── .gitignore                   # Ignores node_modules, dist, and all .env* secret files
├── index.html                   # App entry HTML with Inter font and ClientFlow title
├── package.json                 # React, Vite, Tailwind CSS v4, Lucide icons
├── vite.config.js               # Vite + React + @tailwindcss/vite configuration
├── README.md                    # Complete product, role, workflow & business rules spec
└── src/
    ├── main.jsx                 # React root mount
    ├── App.jsx                  # Top-level layout & feature routing state
    ├── styles/
    │   └── index.css            # Tailwind CSS v4 import & navy/blue SaaS theme tokens
    ├── config/
    │   └── env.js               # Safe env reader (VITE_SUPABASE_URL / ANON_KEY)
    ├── lib/
    │   └── supabaseClient.js    # Day 2 Supabase client boundary & adapter contract
    ├── constants/
    │   ├── roles.js             # Role definitions & permission matrix
    │   └── slaRules.js          # Priority tiers, SLA targets, escalation & stage rules
    ├── data/
    │   └── mockData.js          # Realistic B2B seed data (clients, milestones, tickets)
    ├── services/
    │   ├── authService.js       # Phase 1 mock session / Day 2 Supabase Auth interface
    │   ├── onboardingService.js # Onboarding pipeline & milestone gate operations
    │   ├── ticketService.js     # Ticket triage, status transitions & escalation ops
    │   └── slaEngine.js         # Deterministic SLA deadline, status & countdown engine
    ├── context/
    │   └── AuthContext.jsx      # Active user & role-switching context
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.jsx     # Main responsive SaaS shell
    │   │   ├── Sidebar.jsx      # Navy navigation rail & brand header
    │   │   └── Topbar.jsx       # Search, SLA alert pill, and live role switcher
    │   └── ui/
    │       ├── Badge.jsx        # Semantic priority, role & escalation badges
    │       ├── Card.jsx         # Clean white surface card container
    │       ├── ProgressBar.jsx  # Navy/blue onboarding completion progress bar
    │       └── StatCard.jsx     # KPI metric card
    └── features/
        ├── dashboard/
        │   └── DashboardPage.jsx
        ├── onboarding/
        │   └── OnboardingPage.jsx
        ├── tickets/
        │   └── TicketsPage.jsx
        ├── clients/
        │   └── ClientsPage.jsx
        ├── sla/
        │   └── SlaPoliciesPage.jsx
        └── settings/
            └── SettingsPage.jsx
```

---

## 7. Getting Started (Phase 1 Local Development)

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`

### Installation & Run
```bash
npm install
npm run dev
```

> **Windows PowerShell Note:** If PowerShell blocks `npm` with `npm.ps1 cannot be loaded because running scripts is disabled on this system`, run via `npm.cmd` instead (or use Command Prompt):
> ```powershell
> npm.cmd install
> npm.cmd run dev
> ```

### Production Build Check
```bash
npm run build
npm run preview
```

---

## 8. Day 2 Supabase Integration Plan & Security

The codebase is intentionally decoupled so Day 2 backend integration requires **zero UI rewrites**:
1. **Install SDK**: `npm install @supabase/supabase-js` on Day 2.
2. **Configure Local Env**: Copy `.env.example` to `.env.local` (never committed) and supply `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. **Wire `src/lib/supabaseClient.js`**: Instantiate `createClient(env.supabaseUrl, env.supabaseAnonKey)` when configured.
4. **Swap Service Implementations**: Replace in-memory operations inside `src/services/authService.js`, `onboardingService.js`, and `ticketService.js` with Supabase queries and Row-Level Security (RLS) policies scoped by `organization_id` and `role`.
5. **Security Rules**:
   - Never commit `.env` or `.env.local` files.
   - Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `VITE_*` variables.
