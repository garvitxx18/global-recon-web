import { useState } from 'react'
import type { Dataset, DatasetProfile } from '../../services/recon'

function pct(value?: number | null): string {
  if (value == null || Number.isNaN(value)) {
    return '—'
  }
  return `${Math.round(value * 100)}%`
}

export function ReconDatasetSummary({
  dataset,
  profile,
  compact = false,
}: {
  dataset: Dataset | null
  profile: DatasetProfile | null
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)

  if (!dataset) {
    return <p className="mt-2 text-[11px] text-zinc-400">No file uploaded.</p>
  }

  return (
    <div className="mt-2">
      <p className="font-mono text-[11px] text-zinc-500">
        {dataset.rowCount.toLocaleString()} rows · {dataset.format} · {profile?.columns.length ?? 0} fields · {dataset.status}
      </p>
      {profile && profile.columns.length > 0 && !compact ? (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {profile.columns.map((column) => (
              <span key={column.columnName} className="border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
                {column.columnName}
                <span className="text-zinc-400">:{column.type.toLowerCase()}</span>
              </span>
            ))}
          </div>
          <button
            type="button"
            className="mt-2 text-[11px] text-zinc-500 hover:text-zinc-900"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Hide profile' : 'Show profile'}
          </button>
          {open ? (
            <table className="mt-2 w-full text-left text-[11px]">
              <thead className="text-[10px] uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="py-1 font-medium">Field</th>
                  <th className="py-1 font-medium">Type</th>
                  <th className="py-1 font-medium">Null %</th>
                  <th className="py-1 font-medium">Unique %</th>
                  <th className="py-1 font-medium">Examples</th>
                </tr>
              </thead>
              <tbody>
                {profile.columns.map((column) => (
                  <tr key={column.columnName} className="border-t border-zinc-100">
                    <td className="py-1 font-mono">{column.columnName}</td>
                    <td className="py-1 uppercase text-zinc-500">{column.type}</td>
                    <td className="py-1 font-mono">{pct(column.nullPercentage)}</td>
                    <td className="py-1 font-mono">{pct(column.uniqueRatio)}</td>
                    <td className="py-1 text-zinc-500">{(column.sampleValues ?? []).slice(0, 3).join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
