import type { ReactNode } from 'react'

/**
 * COMPANY: use the existing MainView from src/components/main-view.
 */
export function MainView({ children }: { children: ReactNode }) {
  return <main className="min-h-0 flex-1 overflow-auto bg-zinc-50">{children}</main>
}
