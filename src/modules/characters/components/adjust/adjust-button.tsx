'use client'

import { Settings2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

type Props = {
  label: string
  className?: string
  dialog: (close: () => void) => ReactNode
}

/** a engrenagem e o diálogo que ela abre */
export function AdjustButton({ label, className = '', dialog }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
        className={`grid size-6 shrink-0 place-items-center rounded-sm text-text-muted transition hover:bg-surface-raised hover:text-title ${className}`}
      >
        <Settings2 className="size-4" aria-hidden="true" />
      </button>
      {open && dialog(() => setOpen(false))}
    </>
  )
}
