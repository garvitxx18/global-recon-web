import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="bg-white px-4 py-6">
      <h1 className="text-[18px] font-semibold text-zinc-950">Page not found</h1>
      <Link to="/global-recon" className="mt-2 inline-block text-[12px] text-zinc-600 underline">
        Back to workspace
      </Link>
    </div>
  )
}
