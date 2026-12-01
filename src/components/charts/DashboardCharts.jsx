import { Card } from '../ui/Card';
import { TICKET_PRIORITIES, ONBOARDING_STAGES } from '../../constants/slaRules';

/**
 * Horizontal Bar Chart for Ticket Priority Distribution (Critical, High, Medium, Low).
 */
export function PriorityDistributionChart({ tickets }) {
  const order = ['P1', 'P2', 'P3', 'P4'];
  const total = tickets.length || 1;
  const barColors = {
    P1: 'bg-rose-500',
    P2: 'bg-amber-500',
    P3: 'bg-blue-600',
    P4: 'bg-slate-400',
  };

  return (
    <Card
      title="Ticket Priority Breakdown"
      subtitle="Distribution across Critical, High, Medium, and Low tiers"
    >
      <div className="space-y-3.5">
        {order.map((code) => {
          const meta = TICKET_PRIORITIES[code];
          const count = tickets.filter((t) => t.priority === code).length;
          const pct = Math.round((count / total) * 100);
          return (
            <div key={code} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B1F3A]">
                  {meta.code} · {meta.label}
                </span>
                <span className="font-mono text-slate-600">
                  {count} ({pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-2.5 rounded-full transition-all duration-300 ${barColors[code]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/**
 * SVG Ring Chart for SLA Compliance & Breach Health.
 */
export function SlaHealthDonutChart({ tickets }) {
  const total = tickets.length || 1;
  const breached = tickets.filter((t) => t.sla.health === 'Breached').length;
  const atRisk = tickets.filter((t) => t.sla.health === 'At Risk').length;
  const compliant = tickets.length - breached;
  const compliancePct = Math.round((compliant / total) * 100);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const compliantStroke = (compliancePct / 100) * circumference;

  return (
    <Card
      title="SLA Compliance Health"
      subtitle="Real-time ratio of compliant vs breached tickets"
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90" aria-label={`SLA Compliance ${compliancePct}%`}>
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="#fee2e2"
              strokeWidth="12"
            />
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="#2563eb"
              strokeWidth="12"
              strokeDasharray={`${compliantStroke} ${circumference}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-[#0B1F3A]">{compliancePct}%</span>
            <span className="text-[10px] font-medium text-slate-500">Compliant</span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2 text-xs">
          <div className="flex items-center justify-between rounded-lg bg-blue-50/70 px-3 py-1.5">
            <span className="font-medium text-[#0B1F3A]">Compliant / Met</span>
            <span className="font-bold text-blue-700">{compliant}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-amber-50/80 px-3 py-1.5">
            <span className="font-medium text-amber-900">At Risk (≥75% SLA)</span>
            <span className="font-bold text-amber-700">{atRisk}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-rose-50/80 px-3 py-1.5">
            <span className="font-medium text-rose-900">Breached (&gt;100% SLA)</span>
            <span className="font-bold text-rose-700">{breached}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Column Chart showing Client Onboarding Stage distribution across Stages 1-5.
 */
export function OnboardingStageChart({ clients }) {
  const maxCount = Math.max(
    1,
    ...ONBOARDING_STAGES.map(
      (s) => clients.filter((c) => c.onboardingStage === s.stage).length
    )
  );

  return (
    <Card
      title="Onboarding Stage Distribution"
      subtitle="Active B2B accounts across the 5-stage gate pipeline"
    >
      <div className="grid grid-cols-5 items-end gap-3 pt-4">
        {ONBOARDING_STAGES.map((stage) => {
          const count = clients.filter((c) => c.onboardingStage === stage.stage).length;
          const heightPct = Math.max(12, Math.round((count / maxCount) * 100));
          return (
            <div key={stage.stage} className="flex flex-col items-center gap-2 text-center">
              <span className="text-xs font-bold text-[#0B1F3A]">{count}</span>
              <div className="flex h-28 w-full items-end justify-center rounded-lg bg-slate-50 p-1.5">
                <div
                  className="w-full max-w-10 rounded-md bg-[#0B1F3A] transition-all duration-300"
                  style={{ height: `${count === 0 ? 8 : heightPct}%`, opacity: count === 0 ? 0.2 : 1 }}
                />
              </div>
              <span className="text-[11px] font-medium leading-tight text-slate-600">
                S{stage.stage}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
