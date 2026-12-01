import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'border-accent bg-accent text-on-accent hover:border-accent-hover hover:bg-accent-hover hover:shadow-glow',
  secondary: 'border-border-control bg-surface-raised hover:border-title',
  ghost: 'border-transparent text-text-muted hover:border-border hover:text-text',
  danger: 'border-damage bg-surface-raised text-damage hover:bg-surface',
}

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-sm border px-3 text-data font-semibold transition ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
