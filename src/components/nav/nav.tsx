import { NavLink } from 'react-router-dom'

/**
 * COMPANY: do not keep this Nav. Add a "Global Recon" item to the existing
 * DWS navigation implementation (src/components/nav). Do not create a new shell.
 */
export function Nav() {
  return (
    <nav aria-label="Primary">
      <NavLink
        to="/global-recon"
        className={({ isActive }) =>
          `border-b-2 px-3 py-1 text-[11px] uppercase tracking-[0.14em] ${
            isActive ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-white'
          }`
        }
      >
        Workspace
      </NavLink>
    </nav>
  )
}
