# ClientFlow System Architecture

This document describes the **ClientFlow** technical architecture, distinguishing **currently implemented frontend functionality (Phase 1 & Phase 2)** from **planned Day 2 backend, API, and database capabilities**.

> **Implementation Status Disclaimer:** ClientFlow currently runs as a frontend React + Vite application backed by deterministic in-memory mock data and a pure-TypeScript/JS SLA engine. **None of the `/api/*` backend endpoints, server-side JWT verification, or Supabase PostgreSQL / Row-Level Security (RLS) policies are implemented yet**—they are explicitly designed here as the Day 2 integration contract.

---

## 1. Visual Architecture Overview

```mermaid
flowchart LR
    subgraph HOSTING["External Hosting & CI/CD Layer (Freemium Stack)"]
        GH["GitHub\nSource & PR CI"]
        VC["Vercel\nStatic Edge Hosting & Serverless API"]
        SB_CLOUD["Supabase Cloud\nManaged Auth & Postgres"]
        GH --> VC
    end

    subgraph FRONTEND["Frontend Layer — Implemented Now (React + Vite + Tailwind)"]
        UI["Role-Aware UI Shell\nAdmin · Agent · Client"]
        GUARD["Client Route & Role Guards\nAuthContext + PERMISSIONS"]
        SVC["Service Adapter Layer\nsrc/services/*"]
        SLA_FE["SLA Rule Engine\nsrc/services/slaEngine.js"]
        MOCK["In-Memory Mock Store\nsrc/data/mockData.js"]

        UI --> GUARD
        GUARD --> SVC
        SVC --> SLA_FE
        SVC -. "Active in Phase 1-2" .-> MOCK
    end

    subgraph API["API Layer — Planned Day 2 (Vercel Serverless / Edge)"]
        AUTH_API["POST /api/auth/login"]
        CLI_API["GET /api/clients"]
        ONB_API["POST /api/onboarding\nPATCH /api/onboarding/:id/milestones"]
        TKT_API["GET & POST /api/tickets\nPATCH /api/tickets/:id/status\nGET /api/tickets/:id/sla"]
    end

    subgraph AUTH["Authentication Layer — Planned Day 2"]
        SB_AUTH["Supabase Auth\nJWT + Role & Org Claims"]
    end

    subgraph DB["Database Layer — Planned Day 2"]
        PG["Supabase PostgreSQL\nclients · milestones · tickets · sla_events"]
        RLS["Row-Level Security Policies\nScoped by organization_id & role"]
        PG --- RLS
    end

    VC --> UI
    SVC == "Day 2 Cutover" ==> API
    API --> SB_AUTH
    API --> PG
    SB_CLOUD --- SB_AUTH
    SB_CLOUD --- PG
```

---

## 2. Frontend Architecture (Implemented)

| Layer | File(s) | Responsibility | Status |
| :--- | :--- | :--- | :--- |
| **Build & Bundler** | `vite.config.js`, `index.html` | Fast HMR dev server and optimized static bundle via Vite 8 + `@tailwindcss/vite` v4. | **Implemented** |
| **Application Shell** | `src/App.jsx`, `src/components/layout/*` | Responsive navy-and-white SaaS layout, URL path synchronization (`/architecture`, `/onboarding`, `/tickets`, etc.), and role-filtered navigation. | **Implemented** |
| **Auth & Role Context** | `src/context/AuthContext.jsx`, `src/constants/roles.js` | Provides current user profile, RBAC permission flags, and a Phase 1–2 demo role switcher (`WORKSPACE_ADMIN`, `SUPPORT_AGENT`, `CLIENT`). | **Implemented (Mock Session)** |
| **Domain Constants** | `src/constants/slaRules.js` | Single source of truth for `P1`–`P4` SLA targets, 75% `At Risk` ratio, escalation tiers, and 5-stage onboarding gate rules. | **Implemented** |
| **Service Adapters** | `src/services/authService.js`, `onboardingService.js`, `ticketService.js` | Decoupled data-access boundary so Day 2 backend integration swaps mock operations for HTTP/Supabase calls without rewriting UI pages. | **Implemented (Mock Adapter)** |
| **SLA Engine** | `src/services/slaEngine.js` | Pure deterministic evaluator computing First Response / Resolution deadlines, remaining durations, `Paused` state, and recommended escalation tiers. | **Implemented (Client-Side)** |
| **Env & SDK Stub** | `src/config/env.js`, `src/lib/supabaseClient.js` | Reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` safely without crashing when unconfigured. | **Implemented (Stub)** |

---

## 3. Planned Day 2 API Endpoints Contract

> **Status:** **Planned (Day 2)** — Not yet implemented on a backend server. Today, equivalent state mutations occur locally inside `src/App.jsx` and `src/services/*`.

| Method & Path | Purpose | Authorized Roles | Request / Response Summary | Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/auth/login` | Authenticate user via Supabase Auth and issue session token with `role` and `organization_id` claims. | Public (unauthenticated) | **Req:** `{ email, password }` → **Res:** `{ accessToken, user: { id, role, organizationId } }` | **Planned (Day 2)** |
| `GET /api/clients` | List B2B client organizations with onboarding stage and health summary. | Workspace Admin, Support Agent *(Client receives only own org)* | **Res:** `Client[]` filtered by RLS `organization_id` | **Planned (Day 2)** |
| `POST /api/onboarding` | Initialize a 5-stage onboarding pipeline and default milestone checklist for a newly signed client. | Workspace Admin | **Req:** `{ clientId, goLiveTarget, primaryAgentId }` → **Res:** `{ pipelineId, milestones[] }` | **Planned (Day 2)** |
| `PATCH /api/onboarding/:id/milestones` | Update a milestone status or record Client UAT sign-off, enforcing sequential stage-gate validation server-side. | Workspace Admin, Support Agent, Client *(Client limited to UAT approval milestones)* | **Req:** `{ milestoneId, status, notes }` → **Res:** `{ milestone, progressPercent }` | **Planned (Day 2)** |
| `GET /api/tickets` | Fetch support tickets scoped to user role, filtered by priority, status, or SLA health. | Workspace Admin, Support Agent, Client *(own org only)* | **Query:** `?priority=P1&health=Breached` → **Res:** `EnrichedTicket[]` (excluding `internalNote` for Clients) | **Planned (Day 2)** |
| `POST /api/tickets` | Create a prioritized support ticket and stamp initial First Response & Resolution SLA deadlines. | Workspace Admin, Support Agent, Client | **Req:** `{ clientId, subject, category, priority, description }` → **Res:** `Ticket` | **Planned (Day 2)** |
| `PATCH /api/tickets/:id/status` | Transition ticket status (`Open` → `In Progress` → `Waiting on Client` → `Resolved`), log first response, or escalate tier. | Workspace Admin, Support Agent *(Client can request escalation)* | **Req:** `{ status, escalationTier?, assigneeId? }` → **Res:** Updated `Ticket` + SLA pause/resume audit event | **Planned (Day 2)** |
| `GET /api/tickets/:id/sla` | Return authoritative server-computed SLA timeline, paused duration, breach flags, and escalation audit trail. | Workspace Admin, Support Agent, Client *(own org only)* | **Res:** `{ health, phase, firstResponseDeadline, resolutionDeadline, elapsedPercent, escalationTier }` | **Planned (Day 2)** |

---

## 4. Three Security Boundaries

### Boundary 1: Authentication & Role-Based Route Guards
- **Current (Frontend UX Guard):** `AuthContext` and `PERMISSIONS` (`src/constants/roles.js`) hide restricted tabs (`/clients`, `/settings`), internal triage notes, and admin-only actions (engineer reassignment) when active role is `CLIENT` or `SUPPORT_AGENT`.
- **Planned (Day 2 Enforcement):** Every `/api/*` endpoint verifies a signed Supabase JWT on the server, extracts `user.role` and `user.organization_id`, and rejects unauthorized mutations with `401 Unauthorized` or `403 Forbidden`. Frontend route guards alone are never treated as a security boundary.

### Boundary 2: Environment Variable Isolation
- **Current (Strict Client Hygiene):** Only `.env.example` placeholder keys are tracked in Git; `.gitignore` excludes all `.env`, `.env.local`, and `.env.*.local` files. `src/config/env.js` only reads `VITE_`-prefixed public configuration (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- **Planned (Day 2 Secret Separation):** Sensitive credentials such as `SUPABASE_SERVICE_ROLE_KEY` and webhook signing secrets live strictly in server-side Vercel Environment Variables and are **never** prefixed with `VITE_` or bundled into browser JavaScript.

### Boundary 3: Database Access Permissions & Supabase Row-Level Security (RLS)
- **Current:** No database connection is active; mock data is scoped in-memory by `getVisibleClients()` and `getVisibleTickets()`.
- **Planned (Day 2 Database Defense-in-Depth):**
  - Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on `clients`, `milestones`, `tickets`, and `sla_events`.
  - **Workspace Admin / Support Agent policies:** Permitted to read/write agency-wide rows (with Admin-only policies on SLA policy configuration and reassignment).
  - **Client policies:** Restricted at the PostgreSQL row level via `auth.jwt() ->> 'organization_id' = organization_id`, and column-level/view projection strips `internal_note` so client tokens cannot read internal agency commentary even if queried directly.

---

## 5. SLA Calculation & Escalation Workflow

1. **Ticket Creation (`createdAt`)**:
   - Priority (`P1`–`P4`) determines targets:
     - **P1 Critical**: `15m` First Response / `4h` Resolution (`24×7`)
     - **P2 High**: `1h` First Response / `8h` Resolution
     - **P3 Normal**: `4h` First Response / `24h` Resolution
     - **P4 Low**: `8h` First Response / `72h` Resolution
2. **Active Phase Selection**:
   - If `firstRespondedAt` is null → engine evaluates against **First Response Deadline**.
   - Once `firstRespondedAt` is recorded → engine evaluates against **Resolution Deadline**.
3. **Pause Rule (`Waiting on Client`)**:
   - Setting status to `Waiting on Client` pauses the SLA timer (`health: "Paused"`). On Day 2, server timestamps accumulate `paused_duration_ms` to shift deadlines accurately.
4. **Health Evaluation & Escalation Triggers**:
   - `< 75%` elapsed → **On Track**
   - `>= 75%` and `<= 100%` elapsed → **At Risk** → Triggers **Tier 1** (Senior Agent / Lead Alert)
   - `> 100%` elapsed (or unanswered P1 > `15m`) → **Breached** → Triggers **Tier 2** (Workspace Admin Escalation)
   - `>= 2` breaches for same client in 30 days (or unresolved P1 > `4h`) → Triggers **Tier 3** (Executive Account Risk Review & account health downgraded to `At Risk`).

---

## 6. Freemium Hosting & Infrastructure Stack

| Component | Service (Freemium Tier) | Role in ClientFlow | Phase |
| :--- | :--- | :--- | :--- |
| **Frontend & Build** | **React 19 + Vite 8 + Tailwind CSS v4** | Component UI, client-side routing (`/architecture`), SLA rule engine, and static production bundle. | **Implemented (Phase 1–2)** |
| **Source Control & CI** | **GitHub** | Version control, pull request checks, and automatic deployment triggers to Vercel on `main`. | **Active** |
| **Hosting & Serverless API** | **Vercel (Hobby / Free Tier)** | Global CDN hosting for Vite `dist/` output plus Day 2 serverless `/api/*` functions with isolated server env vars. | **Ready for Deploy** |
| **Auth & Database** | **Supabase (Free Tier)** | Managed PostgreSQL, Supabase Auth (JWT + RBAC claims), and Row-Level Security (RLS) policies. | **Planned (Day 2)** |
