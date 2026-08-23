/**
 * COMPANY: replace with the existing last-logged-in component from the DWS template.
 */
export function LastLoggedIn({ email }: { email?: string }) {
  if (!email) {
    return null
  }
  return <span className="font-mono text-[11px] text-slate-400">{email}</span>
}
