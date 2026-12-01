import { Check, Database, Lock, Shield } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { PERMISSIONS, ROLE_META, ROLES } from '../../constants/roles';
import { isSupabaseConfigured } from '../../config/env';
import { DATA_PROVIDER_MODE } from '../../lib/supabaseClient';

const PERMISSION_LABELS = [
  { key: 'canViewAllClients', label: 'View All Client Accounts' },
  { key: 'canManageOnboarding', label: 'Edit Onboarding Milestones' },
  { key: 'canApproveUatGate', label: 'Approve Client UAT Gate' },
  { key: 'canTriageTickets', label: 'Triage & Update Ticket Status' },
  { key: 'canReassignTickets', label: 'Reassign Engineers' },
  { key: 'canEscalateTickets', label: 'Escalate Tickets' },
  { key: 'canViewInternalNotes', label: 'View Internal Agency Notes' },
  { key: 'canEditSlaPolicies', label: 'Modify SLA Policies' },
];

export function SettingsPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Day 2 Supabase Readiness */}
        <Card
          title="Day 2 Supabase Integration Readiness"
          subtitle="Decoupled service boundaries ready for backend wiring"
          action={
            <Badge tone={configured ? 'emerald' : 'blue'}>
              {configured ? 'Env Configured' : 'Phase 1 Mock Mode'}
            </Badge>
          }
        >
          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">
                  Active Data Provider: <code className="text-blue-700">{DATA_PROVIDER_MODE}</code>
                </p>
                <p className="mt-1 leading-relaxed">
                  All UI modules read through <code>src/services/</code> adapters. Connecting Supabase on Day 2 requires zero component rewrites.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1F3A]" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">Secret Hygiene Enforced</p>
                <p className="mt-1 leading-relaxed">
                  Only <code>.env.example</code> placeholders are committed. Real <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> belong strictly in untracked <code>.env.local</code>.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Architecture Overview */}
        <Card
          title="Phase 1 Service Layer Architecture"
          subtitle="Clean frontend modules mapped to Day 2 tables & RLS"
        >
          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="font-mono text-[#0B1F3A]">src/lib/supabaseClient.js</span>
              <Badge tone="slate">SDK Boundary</Badge>
            </li>
            <li className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="font-mono text-[#0B1F3A]">src/services/authService.js</span>
              <Badge tone="blue">Auth & RBAC</Badge>
            </li>
            <li className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="font-mono text-[#0B1F3A]">src/services/onboardingService.js</span>
              <Badge tone="blue">Milestones & Gates</Badge>
            </li>
            <li className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="font-mono text-[#0B1F3A]">src/services/ticketService.js</span>
              <Badge tone="blue">Triage & Escalations</Badge>
            </li>
            <li className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="font-mono text-[#0B1F3A]">src/services/slaEngine.js</span>
              <Badge tone="navy">Pure SLA Rules</Badge>
            </li>
          </ul>
        </Card>
      </div>

      {/* Role Permission Matrix */}
      <Card
        title="Role-Based Access Control (RBAC) Matrix"
        subtitle="Enforced in Phase 1 UI and mapped to Supabase Row-Level Security (RLS) on Day 2"
        action={<Shield className="h-4 w-4 text-blue-600" />}
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Capability</th>
                <th className="px-5 py-3.5 text-center">{ROLE_META[ROLES.WORKSPACE_ADMIN].label}</th>
                <th className="px-5 py-3.5 text-center">{ROLE_META[ROLES.SUPPORT_AGENT].label}</th>
                <th className="px-5 py-3.5 text-center">{ROLE_META[ROLES.CLIENT].label}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {PERMISSION_LABELS.map((perm) => (
                <tr key={perm.key}>
                  <td className="px-5 py-3 font-medium text-slate-800">{perm.label}</td>
                  {[ROLES.WORKSPACE_ADMIN, ROLES.SUPPORT_AGENT, ROLES.CLIENT].map((r) => (
                    <td key={r} className="px-5 py-3 text-center">
                      {PERMISSIONS[r][perm.key] ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
