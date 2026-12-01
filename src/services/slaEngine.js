import { SLA_AT_RISK_RATIO, TICKET_PRIORITIES } from '../constants/slaRules';

/**
 * Deterministic SLA evaluation engine.
 * Evaluates First Response & Resolution compliance, remaining time, and escalation eligibility.
 */
export function evaluateTicketSla(ticket, referenceTimeMs = Date.now()) {
  const policy = TICKET_PRIORITIES[ticket.priority] || TICKET_PRIORITIES.P3;
  const createdMs = new Date(ticket.createdAt).getTime();

  const firstResponseDeadlineMs = createdMs + policy.firstResponseMinutes * 60 * 1000;
  const resolutionDeadlineMs = createdMs + policy.resolutionMinutes * 60 * 1000;

  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    const resolvedMs = ticket.resolvedAt ? new Date(ticket.resolvedAt).getTime() : referenceTimeMs;
    const metResolution = resolvedMs <= resolutionDeadlineMs;
    return {
      policy,
      health: metResolution ? 'Met' : 'Breached',
      phase: 'Resolution',
      remainingLabel: metResolution ? 'Closed within SLA' : 'Closed after SLA',
      elapsedPercent: 100,
      firstResponseDeadlineMs,
      resolutionDeadlineMs,
      recommendedEscalationTier: ticket.escalationTier || 0,
    };
  }

  if (ticket.status === 'Waiting on Client') {
    return {
      policy,
      health: 'Paused',
      phase: 'Waiting on Client',
      remainingLabel: 'SLA clock paused',
      elapsedPercent: 40,
      firstResponseDeadlineMs,
      resolutionDeadlineMs,
      recommendedEscalationTier: ticket.escalationTier || 0,
    };
  }

  const awaitingFirstResponse = !ticket.firstRespondedAt;
  const targetMs = awaitingFirstResponse ? firstResponseDeadlineMs : resolutionDeadlineMs;
  const totalWindowMs =
    (awaitingFirstResponse ? policy.firstResponseMinutes : policy.resolutionMinutes) * 60 * 1000;

  const elapsedMs = Math.max(0, referenceTimeMs - createdMs);
  const remainingMs = targetMs - referenceTimeMs;
  const elapsedPercent = Math.min(100, Math.round((elapsedMs / totalWindowMs) * 100));

  let health = 'On Track';
  let recommendedEscalationTier = ticket.escalationTier || 0;

  if (remainingMs <= 0) {
    health = 'Breached';
    recommendedEscalationTier = Math.max(recommendedEscalationTier, 2);
  } else if (elapsedMs / totalWindowMs >= SLA_AT_RISK_RATIO) {
    health = 'At Risk';
    recommendedEscalationTier = Math.max(recommendedEscalationTier, 1);
  }

  return {
    policy,
    health,
    phase: awaitingFirstResponse ? 'First Response' : 'Resolution',
    remainingLabel: formatDurationDelta(remainingMs),
    elapsedPercent,
    firstResponseDeadlineMs,
    resolutionDeadlineMs,
    recommendedEscalationTier,
  };
}

export function formatDurationDelta(deltaMs) {
  const absMins = Math.round(Math.abs(deltaMs) / 60000);
  const prefix = deltaMs < 0 ? 'Overdue by ' : '';
  const suffix = deltaMs < 0 ? '' : ' left';

  if (absMins < 60) {
    return `${prefix}${absMins}m${suffix}`;
  }
  const hours = Math.floor(absMins / 60);
  const mins = absMins % 60;
  return mins > 0 ? `${prefix}${hours}h ${mins}m${suffix}` : `${prefix}${hours}h${suffix}`;
}
