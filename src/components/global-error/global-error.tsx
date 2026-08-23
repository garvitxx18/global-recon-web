export function GlobalError({ title, message }: { title?: string; message: string }) {
  return (
    <div className="m-4 border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-900" role="alert">
      <p className="font-semibold">{title ?? 'Unable to load this page'}</p>
      <p className="mt-1">{message}</p>
    </div>
  )
}
