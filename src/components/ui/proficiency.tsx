const MARKS = {
  0: 'border-border-control',
  1: 'border-proficient bg-proficient',
  // anel duplo
  2: 'border-proficient bg-proficient ring-2 ring-proficient ring-offset-2 ring-offset-surface',
}

export function ProficiencyMark({ level, label }: { level: 0 | 1 | 2; label: string }) {
  return (
    <span role="img" aria-label={label} title={label} className="grid size-6 shrink-0 place-items-center">
      <span className={`size-3 rounded-full border-2 ${MARKS[level]}`} />
    </span>
  )
}
