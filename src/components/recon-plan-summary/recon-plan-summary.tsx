import type { ReconPlan } from '../../services/recon'

function pct(value?: number | null): string {
  if (value == null || Number.isNaN(value)) {
    return ''
  }
  return ` · ${Math.round(value * 100)}%`
}

export function ReconPlanSummary({ plan }: { plan: ReconPlan }) {
  return (
    <p className="text-[11px] text-zinc-500">
      <span className="uppercase">{plan.status === 'DRAFT' ? 'review' : plan.status}</span>
      {pct(plan.overallConfidence)}
      {plan.warnings ? <span className="ml-2 text-amber-800">{plan.warnings}</span> : null}
    </p>
  )
}
