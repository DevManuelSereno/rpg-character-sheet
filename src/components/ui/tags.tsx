import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

export function Tag({ children }: { children: ReactNode }) {
  return (
    <li className="inline-flex min-h-7 max-w-full items-center gap-0.5 rounded-full border border-border bg-surface-raised px-3 text-label break-words has-[button]:pr-1">
      {children}
    </li>
  )
}

/** um controle dentro da etiqueta */
export function TagButton({ className = '', ...props }: ComponentProps<'button'> & { 'aria-label': string }) {
  return (
    <button
      type="button"
      className={`grid size-6 shrink-0 place-items-center rounded-full text-text-muted transition hover:bg-surface hover:text-damage aria-disabled:cursor-not-allowed aria-disabled:text-text-disabled ${className}`}
      {...props}
    />
  )
}

export function Tags({ items, onRemove }: { items: string[]; onRemove?: (index: number) => void }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, index) => (
        <Tag key={`${index}-${item}`}>
          <span className="min-w-0 break-words">{item}</span>
          {onRemove && (
            <TagButton aria-label={`Remover ${item}`} onClick={() => onRemove(index)}>
              <X className="size-3" aria-hidden="true" />
            </TagButton>
          )}
        </Tag>
      ))}
    </ul>
  )
}

type GroupProps = { label: string; items: string[]; onRemove?: (index: number) => void; children?: ReactNode }

export function TagGroup({ label, items, onRemove, children }: GroupProps) {
  return (
    <div>
      <h3 className="mb-1 text-caption text-text-muted uppercase">{label}</h3>
      {items.length > 0 ? <Tags items={items} onRemove={onRemove} /> : <p className="text-label text-text-muted">—</p>}
      {children}
    </div>
  )
}
