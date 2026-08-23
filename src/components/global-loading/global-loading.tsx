import { LoadingSpinner } from '../loading-spinner'

export function GlobalLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[12rem] items-center justify-center">
      <LoadingSpinner label={label} />
    </div>
  )
}
