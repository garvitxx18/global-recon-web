export function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-[12px] text-slate-500" role="status">
      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border border-slate-300 border-t-slate-800" />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </div>
  )
}
