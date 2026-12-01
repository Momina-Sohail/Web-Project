import { Badge } from './Badge';
import { TICKET_PRIORITIES } from '../../constants/slaRules';

export function PriorityBadge({ priority }) {
  const meta = TICKET_PRIORITIES[priority] || TICKET_PRIORITIES.P3;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.badgeClass}`}
    >
      {meta.code} · {meta.label}
    </span>
  );
}

const SLA_HEALTH_TONE = {
  Breached: 'rose',
  'At Risk': 'amber',
  'On Track': 'blue',
  Paused: 'slate',
  Met: 'emerald',
};

export function SlaHealthBadge({ health }) {
  return <Badge tone={SLA_HEALTH_TONE[health] || 'slate'}>{health}</Badge>;
}

const MILESTONE_TONE = {
  Completed: 'emerald',
  'In Progress': 'blue',
  'Awaiting Client': 'amber',
  Blocked: 'rose',
  Pending: 'slate',
};

export function MilestoneStatusBadge({ status }) {
  return <Badge tone={MILESTONE_TONE[status] || 'slate'}>{status}</Badge>;
}
