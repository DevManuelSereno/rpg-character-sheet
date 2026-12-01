const MARKS = {
  0: 'border-border-control',
  1: 'border-proficient bg-proficient',
  // anel duplo
  2: 'border-proficient bg-proficient ring-2 ring-proficient ring-offset-2 ring-offset-surface',
}

type Props = {
  level: 0 | 1 | 2
  label: string
  /** com ele o marcador vira botão; o rótulo diz o que o clique faz */
  onClick?: () => void
}

export function ProficiencyMark({ level, label, onClick }: Props) {
  const dot = <span className={`size-3 rounded-full border-2 transition ${MARKS[level]}`} />

  if (!onClick) {
    return (
      <span role="img" aria-label={label} title={label} className="grid size-6 shrink-0 place-items-center">
        {dot}
      </span>
    )
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-6 shrink-0 place-items-center rounded-full transition hover:bg-surface-raised"
    >
      {dot}
    </button>
  )
}
