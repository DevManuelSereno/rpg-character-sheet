// Página provisória para conferir tokens e fontes; a ficha entra no lugar dela na etapa 5.2.
const swatches = [
  { name: 'Painel', className: 'bg-surface' },
  { name: 'Elevado', className: 'bg-surface-raised' },
  { name: 'Recuado', className: 'bg-surface-sunken' },
  { name: 'Ouro velho', className: 'bg-title' },
  { name: 'Brasa', className: 'bg-accent' },
  { name: 'Dano', className: 'bg-damage' },
  { name: 'Cura', className: 'bg-heal' },
  { name: 'PV temporários', className: 'bg-hp-temp' },
  { name: 'Editado à mão', className: 'bg-override' },
]

export default function Page() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="font-display text-page text-title">Salão de Pedra</h1>

      <section className="flex flex-col gap-4 rounded-md bg-surface p-4 shadow-panel">
        <h2 className="font-display text-panel text-title">Amostra da ficha</h2>
        <p className="text-body">Características, proficiências, anotações e condições.</p>
        <p className="text-num-lg">−1 +2 +4 +6</p>
        <p className="text-data text-text-muted">1d8+4 · 18 m · 60 ft · 4 qd</p>

        <details className="group">
          <summary className="inline-flex h-9 cursor-pointer list-none items-center rounded-sm bg-accent px-4 text-data font-semibold text-on-accent transition hover:bg-accent-hover hover:shadow-glow [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Mostrar as cores</span>
            <span className="hidden group-open:inline">Esconder as cores</span>
          </summary>
          <ul className="mt-4 grid grid-cols-3 gap-3">
            {swatches.map((swatch) => (
              <li key={swatch.name} className="flex items-center gap-2 text-label">
                <span
                  aria-hidden="true"
                  className={`size-6 shrink-0 rounded-sm border border-border-control ${swatch.className}`}
                />
                {swatch.name}
              </li>
            ))}
          </ul>
        </details>
      </section>
    </main>
  )
}
