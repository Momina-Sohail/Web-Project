import { ROLES } from '../constants/roles';

/**
 * Onboarding Service (Phase 1 In-Memory / Day 2 Supabase Queries).
 */
export function getVisibleClients(clients, user) {
  if (user.role === ROLES.CLIENT) {
    return clients.filter((c) => c.id === user.organizationId);
  }
  return clients;
}

export function getClientMilestones(milestones, clientId) {
  return milestones
    .filter((m) => m.clientId === clientId)
    .sort((a, b) => a.stage - b.stage);
}

export function computeOnboardingProgress(milestones, clientId) {
  const items = getClientMilestones(milestones, clientId);
  if (items.length === 0) return { completed: 0, total: 0, percent: 0, blockedCount: 0 };
  const completed = items.filter((m) => m.status === 'Completed').length;
  const blockedCount = items.filter((m) => m.status === 'Blocked').length;
  return {
    completed,
    total: items.length,
    percent: Math.round((completed / items.length) * 100),
    blockedCount,
  };
}

/**
 * Business Rule: Stage N+1 cannot be marked Completed while Stage N has non-completed blockers.
 */
export function canCompleteMilestone(milestones, targetMilestone) {
  const priorIncomplete = milestones.some(
    (m) =>
      m.clientId === targetMilestone.clientId &&
      m.stage < targetMilestone.stage &&
      m.status !== 'Completed'
  );
  return !priorIncomplete;
}
