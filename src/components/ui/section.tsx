import { ChevronDown, Plus } from 'lucide-react'
import { useId, type ReactNode } from 'react'

type Props = {
  title: string
  count: string | number
  open: boolean
  onToggle: () => void
  add: { id: string; label: string; onClick: () => void }
  /** controle a mais no cabeçalho, entre o título e o "+" */
  extra?: ReactNode
  children: ReactNode
}

/** recolher e adicionar são alvos separados por uma divisória, para um clique não virar o outro */
export function Section({ title, count, open, onToggle, add, extra, children }: Props) {
  const bodyId = useId()

  return (
    <section className="border-b border-border last:border-b-0">
      <div className="flex items-stretch border-b border-border-soft bg-surface-sunken">
        <h2 className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={onToggle}
            className="flex min-h-12 w-full items-center gap-2 px-4 text-left"
          >
            <ChevronDown
              className={`size-4 shrink-0 text-text-muted transition-transform duration-base ${open ? '' : '-rotate-90'}`}
              aria-hidden="true"
            />
            <span className="font-display text-short text-title">{title}</span>
            <span className="text-label text-text-muted">{count}</span>
          </button>
        </h2>
        {extra}
        <button
          type="button"
          id={add.id}
          aria-label={add.label}
          onClick={add.onClick}
          className="grid w-12 shrink-0 place-items-center border-l border-border text-title transition hover:bg-surface-raised hover:text-text"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div id={bodyId} hidden={!open}>
        {open && children}
      </div>
    </section>
  )
}
