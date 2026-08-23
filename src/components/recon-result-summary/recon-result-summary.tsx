import type { ReconRun } from '../../services/recon'

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: number | string
  tone?: 'emerald' | 'rose' | 'amber' | 'sky'
}) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-800',
    rose: 'bg-rose-50 text-rose-800',
    amber: 'bg-amber-50 text-amber-800',
    sky: 'bg-sky-50 text-sky-800',
  }
  return (
    <span className={`px-1.5 py-0.5 ${tone ? tones[tone] : 'bg-zinc-100 text-zinc-700'}`}>
      {label} {value}
    </span>
  )
}

export function ReconResultSummary({ run }: { run?: ReconRun | null }) {
  if (!run) {
    return <span className="text-[11px] text-zinc-500">Run a plan to diff the JSON structures</span>
  }
  return (
    <div className="flex flex-wrap gap-2 font-mono text-[11px]">
      <Stat label="matched" value={run.matchedCount} tone="emerald" />
      <Stat label="break" value={run.breakCount} tone="rose" />
      <Stat label="left only" value={run.onlyInLeftCount} tone="amber" />
      <Stat label="right only" value={run.onlyInRightCount} tone="sky" />
      <Stat label="dup L/R" value={`${run.duplicateLeftCount}/${run.duplicateRightCount}`} />
    </div>
  )
}
