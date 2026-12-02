import { ChevronDown, Pencil } from 'lucide-react'
import { useId, type ReactNode } from 'react'

type Props = {
  expanded: boolean
  onToggle: () => void
  /** as colunas da linha; a seta é acrescentada no fim */
  columns: string
  children: ReactNode
  /** controle antes do alvo de expandir, fora dele (o marcador de equipado) */
  lead?: ReactNode
  /** controles ao lado, fora do alvo de expandir */
  side?: ReactNode
  edit: { id: string; label: string; onClick: () => void }
  description: ReactNode
}

export function ListRow({ expanded, onToggle, columns, children, lead, side, edit, description }: Props) {
  const descriptionId = useId()

  return (
    <li className="border-b border-border-soft last:border-b-0">
      <div className="flex items-center gap-2 pr-2 hover:bg-row-hover">
        {lead && <span className="pl-4">{lead}</span>}
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={descriptionId}
          onClick={onToggle}
          className={`grid min-h-13 min-w-0 flex-1 items-center gap-2 py-2 pr-1 pl-4 text-left text-data ${columns}`}
        >
          {children}
          <ChevronDown
            className={`size-4 text-text-muted transition-transform duration-base ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {side}
        <button
          type="button"
          id={edit.id}
          aria-label={edit.label}
          onClick={edit.onClick}
          className="grid size-8 shrink-0 place-items-center rounded-sm border border-transparent text-text-muted transition hover:border-border hover:bg-surface-raised hover:text-title"
        >
          <Pencil className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div id={descriptionId} hidden={!expanded} className="bg-surface-sunken px-4 py-3 text-body text-text-muted">
        {description}
      </div>
    </li>
  )
}
