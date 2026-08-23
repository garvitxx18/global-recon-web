import type { ReconFieldMapping, ReconResult } from '../../services/recon'

function display(value: unknown): string {
  if (value == null) {
    return '—'
  }
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

export function ReconResultDetail({
  result,
  fieldMappings,
}: {
  result: ReconResult
  fieldMappings?: ReconFieldMapping[]
}) {
  const diffs = result.differences ?? []

  function mappingFor(leftField: string, rightField: string): ReconFieldMapping | undefined {
    return fieldMappings?.find((row) => row.leftField === leftField && row.rightField === rightField)
  }

  return (
    <div>
      <p className="mb-2 font-mono text-[11px] text-zinc-500">
        {result.status.replaceAll('_', ' ')} · {result.reconKey || 'no key'}
      </p>
      <table className="w-full text-left text-[12px]">
        <thead className="text-[10px] uppercase tracking-wide text-zinc-400">
          <tr>
            <th className="py-1 font-medium">Field</th>
            <th className="py-1 font-medium">Left</th>
            <th className="py-1 font-medium">Right</th>
            <th className="py-1 font-medium">Rule</th>
          </tr>
        </thead>
        <tbody>
          {diffs.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-2 text-zinc-500">
                No field differences.
              </td>
            </tr>
          ) : (
            diffs.map((diff) => {
              const mapping = mappingFor(diff.leftField, diff.rightField)
              return (
                <tr key={`${diff.leftField}:${diff.rightField}`} className="border-t border-zinc-100">
                  <td className="py-1 font-mono text-[11px]">
                    {diff.leftField}
                    {diff.rightField !== diff.leftField ? (
                      <span className="text-zinc-400"> ↕ {diff.rightField}</span>
                    ) : null}
                  </td>
                  <td className="bg-rose-50 px-1 py-1 font-mono text-rose-900">{display(diff.leftValue)}</td>
                  <td className="bg-rose-50 px-1 py-1 font-mono text-rose-900">{display(diff.rightValue)}</td>
                  <td className="py-1 text-[11px] text-zinc-500">
                    {mapping
                      ? `${mapping.matchType}${
                          mapping.matchType === 'NUMERIC_TOLERANCE' ? ` · tol ${mapping.tolerance ?? 0}` : ''
                        }`
                      : '—'}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
