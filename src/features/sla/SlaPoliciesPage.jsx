import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PriorityBadge } from '../../components/ui/SlaBadges';
import {
  ESCALATION_TIERS,
  ONBOARDING_STAGES,
  TICKET_PRIORITIES,
} from '../../constants/slaRules';

export function SlaPoliciesPage() {
  return (
    <div className="space-y-6">
      {/* SLA Deadline Matrix */}
      <Card
        title="Ticket Priorities & SLA Deadlines"
        subtitle="Contractual First Response and Resolution windows enforced by ClientFlow SLA Engine"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">First Response Target</th>
                <th className="px-5 py-3.5">Resolution Target</th>
                <th className="px-5 py-3.5">Coverage Window</th>
                <th className="px-5 py-3.5">Qualification Criteria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {Object.values(TICKET_PRIORITIES).map((item) => (
                <tr key={item.code}>
                  <td className="px-5 py-4">
                    <PriorityBadge priority={item.code} />
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#0B1F3A]">
                    {item.firstResponseMinutes < 60
                      ? `${item.firstResponseMinutes} mins`
                      : `${item.firstResponseMinutes / 60} hour${
                          item.firstResponseMinutes > 60 ? 's' : ''
                        }`}
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#0B1F3A]">
                    {item.resolutionMinutes / 60} hours
                  </td>
                  <td className="px-5 py-4 text-slate-600">{item.coverage}</td>
                  <td className="max-w-md px-5 py-4 leading-relaxed text-slate-600">
                    {item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Escalation Tiers */}
        <Card
          title="Escalation Rules"
          subtitle="Automated and manual triggers protecting client SLAs"
        >
          <div className="space-y-4">
            {ESCALATION_TIERS.map((tier) => (
              <div
                key={tier.tier}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-[#0B1F3A]">{tier.name}</h4>
                  <Badge tone={tier.tier === 3 ? 'rose' : tier.tier === 2 ? 'amber' : 'blue'}>
                    Tier {tier.tier}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Trigger:</span> {tier.trigger}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Action:</span> {tier.action}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Onboarding Gate Rules */}
        <Card
          title="Onboarding 5-Stage Gate Rules"
          subtitle="Sequential stage governance from kickoff to hypercare"
        >
          <div className="space-y-3">
            {ONBOARDING_STAGES.map((stage) => (
              <div
                key={stage.stage}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B1F3A] text-xs font-bold text-white">
                  {stage.stage}
                </span>
                <div className="text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#0B1F3A]">{stage.name}</span>
                    <span className="text-[11px] text-blue-700">· {stage.owner}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">{stage.gateRule}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
