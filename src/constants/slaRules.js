export const TICKET_PRIORITIES = {
  P1: {
    code: 'P1',
    label: 'Critical',
    firstResponseMinutes: 15,
    resolutionMinutes: 240, // 4 hours
    coverage: '24×7',
    description:
      'Production outage, security incident, or complete workflow stoppage with no workaround.',
    badgeClass: 'bg-red-500/15 text-red-300 ring-red-500/30',
  },
  P2: {
    code: 'P2',
    label: 'High',
    firstResponseMinutes: 60, // 1 hour
    resolutionMinutes: 480, // 8 hours
    coverage: 'Business Hours (Extended on Go-Live)',
    description:
      'Major feature degraded or critical onboarding blocker affecting multiple client users.',
    badgeClass: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  },
  P3: {
    code: 'P3',
    label: 'Medium',
    firstResponseMinutes: 240, // 4 hours
    resolutionMinutes: 1440, // 24 hours
    coverage: 'Business Hours',
    description:
      'Standard functional bug, single-user issue, or non-blocking configuration request.',
    badgeClass: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  },
  P4: {
    code: 'P4',
    label: 'Low',
    firstResponseMinutes: 480, // 8 hours
    resolutionMinutes: 4320, // 72 hours
    coverage: 'Business Hours',
    description:
      'Minor UI polish, documentation inquiry, or general enhancement request.',
    badgeClass: 'bg-slate-500/15 text-slate-300 ring-slate-400/25',
  },
};

export const TICKET_STATUSES = [
  'Open',
  'In Progress',
  'Waiting on Client',
  'Resolved',
  'Closed',
];

export const SLA_AT_RISK_RATIO = 0.75; // >= 75% elapsed triggers At Risk

export const ESCALATION_TIERS = [
  {
    tier: 1,
    name: 'Tier 1 — Senior Agent / Lead Alert',
    trigger: '≥ 75% SLA window elapsed (At Risk) or P2 unassigned > 30 mins',
    action: 'Flag ticket At Risk in triage queue and alert assigned Support Agent & team lead.',
  },
  {
    tier: 2,
    name: 'Tier 2 — Workspace Admin Escalation',
    trigger: '100% SLA elapsed (Breached), P1 unanswered > 15 mins, or manual escalation',
    action: 'Escalate to Workspace Admin spotlight; requires Admin acknowledgment & root-cause note.',
  },
  {
    tier: 3,
    name: 'Tier 3 — Executive / Account Risk Review',
    trigger: '≥ 2 SLA breaches for a client in 30 days or P1 unresolved > 4 hours',
    action: 'Downgrade account health to At Risk and schedule formal post-incident review.',
  },
];

export const ONBOARDING_STAGES = [
  {
    stage: 1,
    name: 'Discovery & Kickoff',
    owner: 'Workspace Admin / Client',
    gateRule: 'Contract scope handed over, kickoff completed, and stakeholders confirmed.',
  },
  {
    stage: 2,
    name: 'Environment & Access',
    owner: 'Support Agent',
    gateRule: 'Workspace provisioned, SSO/RBAC active, and sandbox API keys verified.',
  },
  {
    stage: 3,
    name: 'Integration & Build',
    owner: 'Support Agent',
    gateRule: 'Custom modules configured and data migration dry-run completed with 0 critical errors.',
  },
  {
    stage: 4,
    name: 'UAT & Sign-Off',
    owner: 'Client + Support Agent',
    gateRule: 'Hard Gate: Requires explicit Client UAT approval and zero open P1/P2 blockers.',
  },
  {
    stage: 5,
    name: 'Production Go-Live',
    owner: 'Workspace Admin',
    gateRule: 'Production cutover completed and 7-day hypercare passed cleanly.',
  },
];

export const MILESTONE_STATUSES = [
  'Pending',
  'In Progress',
  'Awaiting Client',
  'Blocked',
  'Completed',
];
