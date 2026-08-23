import { JsonTree } from '../json-view'
import type { Dataset, DatasetProfile, DatasetRecordView } from '../../services/recon'

const ACCEPT = '.csv,.json,.xlsx,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export function ReconUpload({
  title,
  dataset,
  profile,
  records,
  notes,
  recordPath,
  busy,
  disabled,
  onNotes,
  onRecordPath,
  onFile,
}: {
  title: string
  dataset: Dataset | null
  profile: DatasetProfile | null
  records: DatasetRecordView[]
  notes: string
  recordPath: string
  busy: boolean
  disabled: boolean
  onNotes: (value: string) => void
  onRecordPath: (value: string) => void
  onFile: (file: File) => void
}) {
  const ingested = Boolean(dataset)
  return (
    <section className="border-b border-zinc-200 bg-white px-4 py-3 lg:border-r lg:last:border-r-0">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-zinc-950">{title}</h2>
        {dataset ? (
          <span className="font-mono text-[11px] text-zinc-500">
            {dataset.rowCount} JSON · {dataset.format} · {dataset.status}
          </span>
        ) : null}
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-400">Ingest notes for the LLM</span>
          <textarea
            className="h-16 w-full resize-y border border-zinc-300 bg-white px-2 py-1.5 text-[12px] outline-none focus:border-zinc-950 disabled:bg-zinc-50"
            placeholder="Example: ignore the header block (single values). File has tradeList and securityList — ingest only trades."
            value={notes}
            disabled={disabled || ingested}
            onChange={(event) => onNotes(event.target.value)}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-400">JSON list path</span>
          <input
            className="h-7 w-full border border-zinc-300 bg-white px-2 font-mono text-[12px] outline-none focus:border-zinc-950 disabled:bg-zinc-50"
            placeholder="tradeList, order, or [].order — leave blank for a root array of flat objects"
            value={recordPath}
            disabled={disabled || ingested}
            onChange={(event) => onRecordPath(event.target.value)}
          />
        </label>
      </div>
      <label className="mb-3 flex cursor-pointer items-center justify-between border border-dashed border-zinc-300 px-3 py-2 hover:border-zinc-950">
        <span className="text-[12px] text-zinc-600">
          {busy ? 'Uploading…' : dataset ? dataset.name : 'Drop CSV / JSON / XLSX'}
        </span>
        <input
          type="file"
          className="hidden"
          disabled={disabled}
          accept={ACCEPT}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) {
              onFile(file)
            }
            event.target.value = ''
          }}
        />
        <span className="bg-zinc-950 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">Choose</span>
      </label>
      {profile ? (
        <div className="mb-2 flex flex-wrap gap-1">
          {profile.columns.map((col) => (
            <span key={col.columnName} className="border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
              {col.columnName}
              <span className="text-zinc-400">:{col.type.toLowerCase()}</span>
            </span>
          ))}
        </div>
      ) : null}
      {records.length > 0 ? (
        <div className="max-h-52 space-y-1 overflow-auto border border-zinc-200 bg-zinc-50 p-2">
          {records.map((record) => (
            <div key={record.id} className="border border-zinc-200 bg-white px-2 py-1">
              <JsonTree value={record.payload} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-zinc-400">
          Nested objects are flattened on upload (`a.c.d`). Set a list path first when you only want one object from each
          item, for example `order`.
        </p>
      )}
    </section>
  )
}
