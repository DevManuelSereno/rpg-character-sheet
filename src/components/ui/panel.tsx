import { useId, type ReactNode } from 'react'

type PanelProps = { children: ReactNode; aside?: ReactNode } & (
  | { title: string; label?: never }
  | { label: string; title?: never }
)

export function Panel({ title, label, aside, children }: PanelProps) {
  const titleId = useId()

  return (
    <section
      aria-label={label}
      aria-labelledby={title ? titleId : undefined}
      className="min-w-0 rounded-md border border-border-soft bg-surface p-4 shadow-panel"
    >
      {title && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="font-display text-panel text-title">
            {title}
          </h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

/** par rótulo e valor; vai dentro de um `<dl>` */
export function PanelRow({ term, detail, children }: { term: string; detail?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border-soft py-1.5 text-data last:border-b-0">
      <dt className="min-w-0 break-words">
        {term}
        {detail && <span className="block text-label text-text-muted">{detail}</span>}
      </dt>
      <dd className="shrink-0 text-right">{children}</dd>
    </div>
  )
}
