import { JsonDiffPair } from '../json-view'
import { DwsButton } from '../dws-button'
import type { ReconResult, ReconStatus } from '../../services/recon'

const RESULT_FILTERS: Array<ReconStatus | 'ALL'> = [
  'ALL',
  'BREAK',
  'MATCHED',
  'ONLY_IN_LEFT',
  'ONLY_IN_RIGHT',
  'DUPLICATE_LEFT',
  'DUPLICATE_RIGHT',
  'AMBIGUOUS',
]

function statusClass(status: ReconStatus): string {
  switch (status) {
    case 'MATCHED':
      return 'bg-emerald-50 text-emerald-700'
    case 'BREAK':
      return 'bg-rose-50 text-rose-700'
    case 'ONLY_IN_LEFT':
      return 'bg-amber-50 text-amber-800'
    case 'ONLY_IN_RIGHT':
      return 'bg-sky-50 text-sky-800'
    default:
      return 'bg-zinc-100 text-zinc-700'
  }
}

export function ReconResultGrid({
  rows,
  filter,
  selectedId,
  resultTotal,
  page,
  locked,
  onFilter,
  onSelect,
  onPage,
}: {
  rows: ReconResult[]
  filter: ReconStatus | 'ALL'
  selectedId?: string | null
  resultTotal: number
  page: number
  locked?: boolean
  onFilter: (filter: ReconStatus | 'ALL') => void
  onSelect: (id: string) => void
  onPage: (delta: number) => void
}) {
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0] ?? null
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-1">
        {RESULT_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            disabled={locked}
            onClick={() => onFilter(item)}
            className={`px-2 py-0.5 text-[10px] uppercase tracking-wide ${
              filter === item ? 'bg-zinc-950 text-white' : 'border border-zinc-200 bg-white text-zinc-500'
            }`}
          >
            {item.replaceAll('_', ' ')}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-zinc-500">{resultTotal} rows</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="max-h-[28rem] overflow-auto border border-zinc-200 bg-white">
          {rows.length === 0 ? (
            <p className="px-2 py-3 text-[11px] text-zinc-500">No rows</p>
          ) : (
            rows.map((row) => {
              const active = selected?.id === row.id
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onSelect(row.id)}
                  className={`flex w-full items-center justify-between border-b border-zinc-100 px-2 py-1.5 text-left ${
                    active ? 'bg-zinc-950 text-white' : 'hover:bg-zinc-50'
                  }`}
                >
                  <span className="truncate font-mono text-[11px]">{row.reconKey || '—'}</span>
                  <span className={`ml-2 shrink-0 px-1.5 py-0.5 text-[9px] uppercase ${active ? 'bg-white text-zinc-900' : statusClass(row.status)}`}>
                    {row.status.replaceAll('_', ' ')}
                  </span>
                </button>
              )
            })
          )}
        </div>
        <div className="min-w-0">
          {selected ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`px-1.5 py-0.5 uppercase ${statusClass(selected.status)}`}>
                  {selected.status.replaceAll('_', ' ')}
                </span>
                <span className="font-mono text-zinc-600">{selected.reconKey || 'no key'}</span>
              </div>
              <JsonDiffPair
                left={selected.leftPayload}
                right={selected.rightPayload}
                leftFields={(selected.differences ?? []).map((diff) => diff.leftField)}
                rightFields={(selected.differences ?? []).map((diff) => diff.rightField)}
              />
            </div>
          ) : (
            <p className="text-[11px] text-zinc-500">Select a row to inspect the JSON diff.</p>
          )}
        </div>
      </div>
      <div className="mt-2 flex justify-end gap-1.5">
        <DwsButton disabled={locked || page === 0} onClick={() => onPage(-1)}>
          Prev
        </DwsButton>
        <DwsButton disabled={locked || (page + 1) * 40 >= resultTotal} onClick={() => onPage(1)}>
          Next
        </DwsButton>
      </div>
    </>
  )
}
