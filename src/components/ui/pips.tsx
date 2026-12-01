const TONES = { accent: 'bg-accent', heal: 'bg-heal', damage: 'bg-damage' }

type Props = {
  /** o nome do grupo, repetido no nome de cada marcador */
  label: string
  total: number
  filled: number
  /** como o leitor de tela chama cada marcador */
  words: { filled: string; empty: string }
  tone?: keyof typeof TONES
  /** cada clique muda um só; quem usa decide o que isso significa */
  onToggle: (wasFilled: boolean) => void
}

/** marcadores em octógono; o número escrito evita depender só da cor */
export function Pips({ label, total, filled, words, tone = 'accent', onToggle }: Props) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span role="group" aria-label={label} className="flex flex-wrap">
        {Array.from({ length: total }, (_, index) => {
          const isFilled = index < filled
          return (
            <button
              key={index}
              type="button"
              aria-label={`${label}, ${index + 1} de ${total}: ${isFilled ? words.filled : words.empty}`}
              onClick={() => onToggle(isFilled)}
              className="group grid size-6 place-items-center rounded-sm"
            >
              {/* a borda do vazio é o próprio octógono maior, com o miolo recuado por cima */}
              <span
                className={`clip-octagon-sm grid size-4 place-items-center transition group-hover:brightness-125 ${isFilled ? TONES[tone] : 'bg-border-control'}`}
              >
                {!isFilled && <span className="clip-octagon-sm size-3 bg-surface-sunken" />}
              </span>
            </button>
          )
        })}
      </span>
      <span aria-hidden="true" className="shrink-0 text-label text-text-muted">
        {filled}/{total}
      </span>
    </div>
  )
}
