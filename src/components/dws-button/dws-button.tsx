import type { ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * COMPANY: replace this stand-in with Button from '@dws/core-ui'.
 */
type Variant = 'primary' | 'secondary' | 'ghost'

export function DwsButton({
  children,
  variant = 'secondary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; variant?: Variant }) {
  const styles: Record<Variant, string> = {
    primary: 'bg-zinc-950 text-white',
    secondary: 'border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-950',
    ghost: 'text-zinc-500 hover:text-zinc-900',
  }
  return (
    <button
      type="button"
      className={`inline-flex h-7 items-center px-2.5 text-[11px] font-medium uppercase tracking-wide disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
