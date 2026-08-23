export function ReconProgress({
  title,
  processed,
  total,
  status,
}: {
  title: string
  processed?: number | null
  total?: number | null
  status?: string
}) {
  const hasCounts = processed != null && total != null && total > 0
  const percent = hasCounts ? Math.min(100, Math.round((processed / total) * 100)) : null

  return (
    <p className="text-[12px] text-zinc-600">
      {title}
      {status ? ` · ${status}` : ''}
      {hasCounts ? ` · ${processed.toLocaleString()} / ${total.toLocaleString()} (${percent}%)` : null}
      {!hasCounts && processed != null ? ` · ${processed.toLocaleString()} records` : null}
    </p>
  )
}
