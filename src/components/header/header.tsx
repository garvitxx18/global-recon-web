import { useState } from 'react'
import { getLocalUserEmail, setLocalUserEmail } from '../../services/common/api/fetch/generic-fetch'
import { Nav } from '../nav'

/**
 * COMPANY: do not keep this Header. Use the existing DWS Header from
 * '@dws/core-ui' / src/components/header. Drop the local email field —
 * identity comes from SSO.
 */
export function Header() {
  const [email, setEmail] = useState(() => getLocalUserEmail())

  return (
    <header className="bg-zinc-950 text-white">
      <div className="flex h-10 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] font-semibold tracking-[0.18em] uppercase">Global Recon</span>
            <span className="text-[11px] text-zinc-500">|</span>
            <span className="text-[11px] text-zinc-300">Reconciliation</span>
          </div>
          <Nav />
        </div>
        {/* LOCAL ONLY: remove this email control on the company laptop */}
        <label className="flex items-center gap-2 text-[11px] text-zinc-400">
          <span className="sr-only">User email</span>
          <input
            type="email"
            className="h-6 w-48 border-0 bg-transparent font-mono text-[11px] text-zinc-300 outline-none placeholder:text-zinc-600"
            placeholder="you@company.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setLocalUserEmail(event.target.value)
            }}
          />
        </label>
      </div>
    </header>
  )
}
