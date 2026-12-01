'use client'

import { Pips } from '../../../../components/ui/pips'
import { setDeathSaves } from '../../actions/hit-points'
import { useSheet } from '../../state/sheet-provider'

const WORDS = { filled: 'marcado, desmarcar', empty: 'em branco, marcar' }

export function DeathSaves() {
  const { sheet, apply } = useSheet()
  const { successes, failures } = sheet.combat.deathSaves

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-sm bg-surface-sunken px-3 py-2 text-label">
      <span className="font-semibold">Contra a morte</span>
      <span className="flex items-center gap-2">
        Sucessos
        <Pips
          label="Sucessos contra a morte"
          total={3}
          filled={successes}
          words={WORDS}
          tone="heal"
          onToggle={(marked) =>
            apply((current) => setDeathSaves(current, successes + (marked ? -1 : 1), failures))
          }
        />
      </span>
      <span className="flex items-center gap-2">
        Falhas
        <Pips
          label="Falhas contra a morte"
          total={3}
          filled={failures}
          words={WORDS}
          tone="damage"
          onToggle={(marked) =>
            apply((current) => setDeathSaves(current, successes, failures + (marked ? -1 : 1)))
          }
        />
      </span>
    </div>
  )
}
