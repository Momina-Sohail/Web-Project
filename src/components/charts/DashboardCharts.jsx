import { Card } from '../ui/Card';
import { TICKET_PRIORITIES, ONBOARDING_STAGES } from '../../constants/slaRules';

/**
 * Horizontal Bar Chart for Ticket Priority Distribution (Critical, High, Medium, Low).
 */
export function PriorityDistributionChart({ tickets }) {
  const order = ['P1', 'P2', 'P3', 'P4'];
  const total = tickets.length || 1;
  const barColors = {
    P1: 'bg-red-500',
    P2: 'bg-amber-500',
    P3: 'bg-sky-400',
    P4: 'bg-slate-400',
  };

  return (
    <Card
      title="Tickets by Priority"
      subtitle="Distribution across P1 Critical through P4 Low tiers"
    >
      <div className="space-y-4">
        {order.map((code) => {
          const meta = TICKET_PRIORITIES[code];
          const count = tickets.filter((t) => t.priority === code).length;
          const pct = tickets.length === 0 ? 0 : Math.round((count / total) * 100);
          return (
            <div key={code} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F8FAFC]">
                  {meta.code} · {meta.label}
                </span>
                <span className="font-mono text-[#94A3B8]">
                  {count} <span className="text-[11px] text-slate-500">({pct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-inset ring-white/5">
                <div
                  className={`cf-bar-enter h-2.5 rounded-full transition-all duration-500 ${barColors[code]}`}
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
  const paused = tickets.filter((t) => t.sla.health === 'Paused').length;
  const compliant = tickets.length - breached;
  const compliancePct = tickets.length === 0 ? 100 : Math.round((compliant / total) * 100);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const compliantStroke = (compliancePct / 100) * circumference;

  return (
    <Card
      title="SLA Compliance Rate"
      subtitle="Live ratio of compliant vs breached tickets"
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-28 w-28 shrink-0">
          <svg
            viewBox="0 0 110 110"
            className="h-full w-full -rotate-90"
            aria-label={`SLA Compliance ${compliancePct}%`}
          >
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="rgba(239, 68, 68, 0.22)"
              strokeWidth="12"
            />
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="url(#cfSlaGrad)"
              strokeWidth="12"
              strokeDasharray={`${compliantStroke} ${circumference}`}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="cfSlaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold tracking-tight text-[#F8FAFC]">
              {compliancePct}%
            </span>
            <span className="text-[10px] font-medium text-[#94A3B8]">Compliant</span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 py-2">
            <span className="font-medium text-indigo-200">On Track / Met</span>
            <span className="font-mono font-bold text-indigo-300">
              {Math.max(0, compliant - atRisk - paused)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2">
            <span className="font-medium text-amber-200">At Risk (≥75% SLA)</span>
            <span className="font-mono font-bold text-amber-300">{atRisk}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2">
            <span className="font-medium text-red-200">Breached (&gt;100%)</span>
            <span className="font-mono font-bold text-red-300">{breached}</span>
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
      title="Onboarding Progress by Stage"
      subtitle="Active B2B accounts across the 5-stage gate pipeline"
    >
      <div className="grid grid-cols-5 items-end gap-2.5 pt-2">
        {ONBOARDING_STAGES.map((stage) => {
          const count = clients.filter((c) => c.onboardingStage === stage.stage).length;
          const heightPct = Math.max(16, Math.round((count / maxCount) * 100));
          return (
            <div key={stage.stage} className="group flex flex-col items-center gap-2 text-center">
              <span className="font-mono text-xs font-bold text-[#F8FAFC]">{count}</span>
              <div className="flex h-28 w-full items-end justify-center rounded-xl border border-[rgba(148,163,184,0.1)] bg-[#0D1220] p-1.5">
                <div
                  className="w-full max-w-9 rounded-lg bg-gradient-to-t from-indigo-600 to-sky-400 transition-all duration-500 group-hover:brightness-110"
                  style={{
                    height: `${count === 0 ? 10 : heightPct}%`,
                    opacity: count === 0 ? 0.18 : 1,
                  }}
                />
              </div>
              <span className="text-[11px] font-medium leading-tight text-[#94A3B8]">
                S{stage.stage}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/**
 * Ticket Volume & Lifecycle Status breakdown derived strictly from current tickets.
 */
export function TicketVolumeTimelineChart({ tickets }) {
  const buckets = [
    {
      label: 'Last 1h',
      count: tickets.filter((t) => Date.now() - new Date(t.createdAt).getTime() <= 3600000).length,
      color: 'from-red-500 to-amber-400',
    },
    {
      label: '1–6h',
      count: tickets.filter((t) => {
        const age = Date.now() - new Date(t.createdAt).getTime();
        return age > 3600000 && age <= 6 * 3600000;
      }).length,
      color: 'from-amber-500 to-sky-400',
    },
    {
      label: '6–24h',
      count: tickets.filter((t) => {
        const age = Date.now() - new Date(t.createdAt).getTime();
        return age > 6 * 3600000 && age <= 24 * 3600000;
      }).length,
      color: 'from-indigo-500 to-sky-400',
    },
    {
      label: '24h+',
      count: tickets.filter((t) => Date.now() - new Date(t.createdAt).getTime() > 24 * 3600000).length,
      color: 'from-emerald-500 to-sky-400',
    },
  ];
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count));

  const statuses = [
    { name: 'Open', tone: 'bg-sky-400' },
    { name: 'In Progress', tone: 'bg-indigo-400' },
    { name: 'Waiting on Client', tone: 'bg-amber-400' },
    { name: 'Resolved', tone: 'bg-emerald-400' },
  ];

  return (
    <Card
      title="Ticket Volume by Age & Status"
      subtitle="Live distribution computed from active workspace ticket timestamps"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-4 items-end gap-3">
          {buckets.map((bucket) => {
            const pct = bucket.count === 0 ? 10 : Math.max(18, Math.round((bucket.count / maxBucket) * 100));
            return (
              <div key={bucket.label} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-[#F8FAFC]">{bucket.count}</span>
                <div className="flex h-24 w-full items-end rounded-xl border border-[rgba(148,163,184,0.1)] bg-[#0D1220] p-1.5">
                  <div
                    className={`w-full rounded-lg bg-gradient-to-t ${bucket.color} transition-all duration-500`}
                    style={{
                      height: `${pct}%`,
                      opacity: bucket.count === 0 ? 0.2 : 1,
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#94A3B8]">{bucket.label}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-[rgba(148,163,184,0.12)] pt-3.5 text-xs sm:grid-cols-4">
          {statuses.map((st) => {
            const count = tickets.filter((t) => t.status === st.name).length;
            return (
              <div
                key={st.name}
                className="flex items-center justify-between rounded-lg bg-[#0D1220] px-2.5 py-1.5 ring-1 ring-[rgba(148,163,184,0.1)]"
              >
                <span className="flex items-center gap-1.5 truncate text-[11px] text-[#94A3B8]">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${st.tone}`} />
                  {st.name}
                </span>
                <span className="font-mono font-semibold text-[#F8FAFC]">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/**
 * Client Health Distribution derived from current client accounts.
 */
export function ClientHealthChart({ clients }) {
  const total = clients.length || 1;
  const healthy = clients.filter((c) => c.healthStatus === 'Healthy').length;
  const atRisk = clients.filter((c) => c.healthStatus === 'At Risk').length;
  const healthyPct = clients.length === 0 ? 100 : Math.round((healthy / total) * 100);
  const atRiskPct = clients.length === 0 ? 0 : 100 - healthyPct;

  return (
    <Card
      title="Client Health Distribution"
      subtitle="Account health status across active onboarding & live clients"
    >
      <div className="space-y-4">
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-800 ring-1 ring-inset ring-white/5">
          {healthy > 0 && (
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${healthyPct}%` }}
              title={`Healthy: ${healthy}`}
            />
          )}
          {atRisk > 0 && (
            <div
              className="h-full bg-red-500 transition-all duration-500"
              style={{ width: `${atRiskPct}%` }}
              title={`At Risk: ${atRisk}`}
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-emerald-200">Healthy Accounts</span>
              <span className="font-mono text-sm font-bold text-emerald-300">{healthy}</span>
            </div>
            <p className="mt-1 text-[11px] text-emerald-300/70">{healthyPct}% of portfolio</p>
          </div>

          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-red-200">At Risk Accounts</span>
              <span className="font-mono text-sm font-bold text-red-300">{atRisk}</span>
            </div>
            <p className="mt-1 text-[11px] text-red-300/70">{atRiskPct}% requiring review</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
