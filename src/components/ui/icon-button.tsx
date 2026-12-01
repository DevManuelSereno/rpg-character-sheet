import type { ComponentProps } from 'react'

/** botão só com ícone; o nome vai em `aria-label` */
export function IconButton({ className = '', ...props }: ComponentProps<'button'> & { 'aria-label': string }) {
  return (
    <button
      type="button"
      className={`grid size-8 shrink-0 place-items-center rounded-sm border border-transparent text-text-muted transition hover:border-border hover:bg-surface-raised hover:text-title ${className}`}
      {...props}
    />
  )
}
