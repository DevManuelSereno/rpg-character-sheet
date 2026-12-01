export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="inline-flex min-h-7 max-w-full items-center rounded-full border border-border bg-surface-raised px-3 text-label break-words"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export function TagGroup({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-1 text-caption text-text-muted uppercase">{label}</h3>
      {items.length > 0 ? <Tags items={items} /> : <p className="text-label text-text-muted">—</p>}
    </div>
  )
}
