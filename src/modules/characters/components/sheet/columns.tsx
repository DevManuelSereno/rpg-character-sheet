'use client'

import { ChevronsLeft, ChevronsRight } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

export function Columns({ left, center, right }: { left: ReactNode; center: ReactNode; right: ReactNode }) {
  const [closed, setClosed] = useState(false)
  const leftId = useId()
  const Icon = closed ? ChevronsRight : ChevronsLeft

  return (
    <div
      className={`grid grid-cols-[250px_minmax(0,1fr)] grid-rows-[auto_1fr] items-start gap-4 wide:grid-rows-1 ${
        closed ? 'wide:grid-cols-[44px_minmax(0,1fr)_260px]' : 'wide:grid-cols-[270px_minmax(0,1fr)_260px]'
      }`}
    >
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col gap-4">
        {/* abaixo de 1180 px não há o que ganhar recolhendo, e a coluna fica sempre aberta */}
        <button
          type="button"
          aria-expanded={!closed}
          aria-controls={leftId}
          aria-label={closed ? 'Abrir a coluna de perícias' : 'Recolher a coluna de perícias'}
          onClick={() => setClosed(!closed)}
          className="hidden size-9 place-items-center rounded-sm border border-border bg-surface-raised text-text-muted transition hover:border-title hover:text-title wide:grid"
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
        <div id={leftId} data-collapsible className={`flex flex-col gap-4 ${closed ? 'wide:hidden' : ''}`}>
          {left}
        </div>
      </div>
      <div className="col-start-2 row-span-2 row-start-1 min-w-0 wide:row-span-1">{center}</div>
      <div className="col-start-1 row-start-2 flex min-w-0 flex-col gap-4 wide:col-start-3 wide:row-start-1">
        {right}
      </div>
    </div>
  )
}
