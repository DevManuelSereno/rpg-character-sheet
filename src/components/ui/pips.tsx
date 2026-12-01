/** usos em octógonos: brasa é disponível, vazio é gasto; o número escrito evita depender só da cor */
export function Pips({ total, available }: { total: number; available: number }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span aria-hidden="true" className="flex flex-wrap gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          // a borda do gasto é o próprio octógono maior, com o miolo recuado por cima
          <span
            key={index}
            className={`clip-octagon-sm grid size-4 place-items-center ${index < available ? 'bg-accent' : 'bg-border-control'}`}
          >
            {index >= available && <span className="clip-octagon-sm size-3 bg-surface-sunken" />}
          </span>
        ))}
      </span>
      <span className="shrink-0 text-label text-text-muted">
        <span className="sr-only">Usos disponíveis: </span>
        {available}/{total}
      </span>
    </div>
  )
}
