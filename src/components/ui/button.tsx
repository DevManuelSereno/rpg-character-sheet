import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'border-accent bg-accent text-on-accent hover:border-accent-hover hover:bg-accent-hover hover:shadow-glow',
  secondary: 'border-border-control bg-surface-raised hover:border-title',
  ghost: 'border-transparent text-text-muted hover:border-border hover:text-text',
  danger: 'border-damage bg-surface-raised text-damage hover:bg-surface',
}

export type ButtonVariant = keyof typeof VARIANTS

/** as classes do botão, para um link com a mesma cara */
export const buttonClass = (variant: ButtonVariant = 'secondary', className = '') =>
  `inline-flex h-9 items-center justify-center gap-2 rounded-sm border px-3 text-data font-semibold transition ${VARIANTS[variant]} ${className}`

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />
}
