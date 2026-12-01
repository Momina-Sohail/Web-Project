import { ROLES } from '../constants/roles';
import { evaluateTicketSla } from './slaEngine';

/**
 * Ticket Triage Service (Phase 1 In-Memory / Day 2 Supabase Queries).
 */
export function getVisibleTickets(tickets, user) {
  if (user.role === ROLES.CLIENT) {
    return tickets.filter((t) => t.clientId === user.organizationId);
  }
  return tickets;
}

export function enrichTicketsWithSla(tickets) {
  const now = Date.now();
  return tickets.map((ticket) => ({
    ...ticket,
    sla: evaluateTicketSla(ticket, now),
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
