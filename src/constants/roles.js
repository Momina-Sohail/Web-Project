export const ROLES = {
  WORKSPACE_ADMIN: 'WORKSPACE_ADMIN',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  CLIENT: 'CLIENT',
};

export const ROLE_META = {
  [ROLES.WORKSPACE_ADMIN]: {
    id: ROLES.WORKSPACE_ADMIN,
    label: 'Workspace Admin',
    shortLabel: 'Admin',
    description:
      'Full agency oversight across onboarding pipelines, SLA policies, escalations, and team assignments.',
    badgeTone: 'navy',
  },
  [ROLES.SUPPORT_AGENT]: {
    id: ROLES.SUPPORT_AGENT,
    label: 'Support Agent',
    shortLabel: 'Agent',
    description:
      'Triages tickets, tracks response & resolution SLAs, resolves issues, and updates technical milestones.',
    badgeTone: 'blue',
  },
  [ROLES.CLIENT]: {
    id: ROLES.CLIENT,
    label: 'Client',
    shortLabel: 'Client',
    description:
      'Tracks own onboarding progress, submits UAT approvals, and creates/monitors prioritized support tickets.',
    badgeTone: 'slate',
  },
};

export const PERMISSIONS = {
  [ROLES.WORKSPACE_ADMIN]: {
    canViewAllClients: true,
    canManageOnboarding: true,
    canApproveUatGate: true,
    canTriageTickets: true,
    canEscalateTickets: true,
    canReassignTickets: true,
    canCreateTickets: true,
    canEditSlaPolicies: true,
    canViewInternalNotes: true,
  },
  [ROLES.SUPPORT_AGENT]: {
    canViewAllClients: true,
    canManageOnboarding: true,
    canApproveUatGate: false,
    canTriageTickets: true,
    canEscalateTickets: true,
    canReassignTickets: false,
    canCreateTickets: true,
    canEditSlaPolicies: false,
    canViewInternalNotes: true,
  },
  [ROLES.CLIENT]: {
    canViewAllClients: false,
    canManageOnboarding: false,
    canApproveUatGate: true,
    canTriageTickets: false,
    canEscalateTickets: true,
    canReassignTickets: false,
    canCreateTickets: true,
    canEditSlaPolicies: false,
    canViewInternalNotes: false,
  },
};
