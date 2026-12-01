import { ROLES } from '../constants/roles';
import { apiClient } from './apiClient';
import { ApiError } from './errorHandler';

/**
 * Onboarding & Client Service (Demo In-Memory / Day 2 API + Supabase Adapter).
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

export async function updateMilestoneRequest(milestoneId, nextStatus, milestones) {
  const response = await apiClient.request({
    method: 'PATCH',
    path: `/api/onboarding/${milestoneId}/milestones`,
    body: { status: nextStatus },
    simulateDelayMs: 150,
    localHandler: () => {
      const target = milestones.find((m) => m.id === milestoneId);
      if (!target) {
        throw new ApiError('Milestone not found.', { status: 404, code: 'NOT_FOUND' });
      }
      if (nextStatus === 'Completed' && !canCompleteMilestone(milestones, target)) {
        throw new ApiError(
          `Sequential Gate Rule: Complete all Stage ${target.stage - 1} milestones before completing "${target.title}".`,
          { status: 422, code: 'GATE_BLOCKED' }
        );
      }
      return { milestoneId, nextStatus };
    },
  });
  return response.data;
}

export async function createClientRequest(payload) {
  const response = await apiClient.request({
    method: 'POST',
    path: '/api/onboarding',
    body: payload,
    simulateDelayMs: 220,
    localHandler: () => {
      const id = `cli-${Date.now().toString(36)}`;
      return {
        client: {
          id,
          name: payload.name.trim(),
          industry: payload.industry.trim(),
          tier: payload.tier,
          csmOwner: 'Elena Vance',
          primaryAgentId: payload.primaryAgentId || 'usr-agent-1',
          primaryAgentName: payload.primaryAgentName || 'Marcus Chen',
          onboardingStage: 1,
          healthStatus: 'Healthy',
          goLiveTarget: payload.goLiveTarget,
          contractValue: payload.tier === 'Enterprise' ? '$75,000 ARR' : '$36,000 ARR',
        },
        initialMilestones: [
          {
            id: `ms-${id}-1`,
            clientId: id,
            stage: 1,
            title: 'Contract & Scope Handover',
            ownerRole: 'Workspace Admin',
            assignee: 'Elena Vance',
            status: 'In Progress',
            dueDate: payload.goLiveTarget,
            requiresClientApproval: false,
            notes: 'Demo onboarding pipeline initialized locally.',
          },
          {
            id: `ms-${id}-2`,
            clientId: id,
            stage: 2,
            title: 'Workspace Provisioning & SSO Setup',
            ownerRole: 'Support Agent',
            assignee: payload.primaryAgentName || 'Marcus Chen',
            status: 'Pending',
            dueDate: payload.goLiveTarget,
            requiresClientApproval: false,
            notes: 'Awaiting Stage 1 completion.',
          },
          {
            id: `ms-${id}-3`,
            clientId: id,
            stage: 4,
            title: 'Client UAT Sign-Off Gate',
            ownerRole: 'Client',
            assignee: 'Client Lead',
            status: 'Pending',
            dueDate: payload.goLiveTarget,
            requiresClientApproval: true,
            notes: 'Requires formal Client approval.',
          },
        ],
      };
    },
  });
  return response.data;
}

export async function reassignClientAgentRequest(clientId, agent) {
  const response = await apiClient.request({
    method: 'PATCH',
    path: `/api/clients/${clientId}/agent`,
    body: { primaryAgentId: agent?.id },
    simulateDelayMs: 120,
    localHandler: () => {
      if (!agent) {
        throw new ApiError('Selected Support Agent not found.', {
          status: 404,
          code: 'AGENT_NOT_FOUND',
        });
      }
      return {
        clientId,
        primaryAgentId: agent.id,
        primaryAgentName: agent.name,
      };
    },
  });
  return response.data;
}

export async function updateClientRequest(clientId, patch) {
  const response = await apiClient.request({
    method: 'PATCH',
    path: `/api/clients/${clientId}`,
    body: patch,
    simulateDelayMs: 140,
    localHandler: () => ({ clientId, patch }),
  });
  return response.data;
}
