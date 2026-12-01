import { ROLES } from '../constants/roles';
import { apiClient } from './apiClient';
import { ApiError } from './errorHandler';
import { evaluateTicketSla } from './slaEngine';

/**
 * Ticket Triage Service (Demo In-Memory / Day 2 API + Supabase Adapter).
 */
export function getVisibleTickets(tickets, user) {
  if (user.role === ROLES.CLIENT) {
    return tickets.filter((t) => t.clientId === user.organizationId);
  }
  return tickets;
}

export function enrichTicketsWithSla(tickets, referenceTimeMs = Date.now()) {
  return tickets.map((ticket) => ({
    ...ticket,
    sla: evaluateTicketSla(ticket, referenceTimeMs),
  }));
}

export function computeTicketMetrics(enrichedTickets) {
  const active = enrichedTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const breached = active.filter((t) => t.sla.health === 'Breached').length;
  const atRisk = active.filter((t) => t.sla.health === 'At Risk').length;
  const escalated = active.filter((t) => (t.escalationTier || 0) >= 1).length;

  const totalEvaluated = enrichedTickets.length || 1;
  const compliantCount = enrichedTickets.filter((t) => t.sla.health !== 'Breached').length;
  const complianceRate = Math.round((compliantCount / totalEvaluated) * 100);

  return {
    openCount: active.length,
    breached,
    atRisk,
    escalated,
    complianceRate,
  };
}

export async function createTicketRequest(payload, nextNumber) {
  const response = await apiClient.request({
    method: 'POST',
    path: '/api/tickets',
    body: payload,
    simulateDelayMs: 220,
    localHandler: () => {
      if (!payload.subject || payload.subject.trim().length < 5) {
        throw new ApiError('Subject must be at least 5 characters.', {
          status: 422,
          code: 'VALIDATION_ERROR',
        });
      }
      return {
        id: `TKT-${nextNumber}`,
        clientId: payload.clientId,
        clientName: payload.clientName,
        subject: payload.subject.trim(),
        category: payload.category,
        priority: payload.priority,
        status: 'Open',
        assigneeId: payload.assigneeId || 'usr-agent-1',
        assigneeName: payload.assigneeName || 'Marcus Chen',
        createdBy: payload.createdBy,
        createdAt: new Date().toISOString(),
        firstRespondedAt: null,
        resolvedAt: null,
        escalationTier: 0,
        description: payload.description.trim(),
        internalNote: 'Demo-only ticket created locally; awaits Day 2 Supabase persistence.',
      };
    },
  });
  return response.data;
}

export async function updateTicketRequest(ticketId, patch) {
  const response = await apiClient.request({
    method: 'PATCH',
    path: `/api/tickets/${ticketId}/status`,
    body: patch,
    simulateDelayMs: 140,
    localHandler: () => ({ ticketId, patch }),
  });
  return response.data;
}
