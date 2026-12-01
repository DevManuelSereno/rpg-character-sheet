import { CircleDashed, Heart, HeartCrack, Skull, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Panel } from '../../../../components/ui/panel'
import { hitDiceTotal } from '../../calc/abilities'
import { hitPointBar, hitPointStatus, type HitPointStatus } from '../../calc/defense'
import { remaining } from '../../calc/derived'
import { HIT_POINT_STATUS_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

// o texto do estado crítico usa a cor de dano, que tem mais contraste que a da barra
const STATUS: Record<HitPointStatus, { icon: LucideIcon; text: string; bar: string }> = {
  unset: { icon: CircleDashed, text: 'text-text-muted', bar: '' },
  healthy: { icon: Heart, text: 'text-hp-full', bar: 'bg-hp-full' },
  wounded: { icon: HeartCrack, text: 'text-hp-wounded', bar: 'bg-hp-wounded' },
  critical: { icon: TriangleAlert, text: 'text-damage', bar: 'bg-hp-critical' },
  down: { icon: Skull, text: 'text-damage', bar: 'bg-hp-critical' },
}

export function HitPointsCard({ sheet }: { sheet: CharacterSheet }) {
  const { hp } = sheet.combat
  const { classes } = sheet.identity
  const status = hitPointStatus(hp)
  const { icon: Icon, text, bar } = STATUS[status]
  const fraction = hitPointBar(hp)

  return (
    <Panel
      title="Pontos de vida"
      aside={
        <span className={`flex items-center gap-1 text-label ${text}`}>
          <Icon className="size-4" aria-hidden="true" />
          {HIT_POINT_STATUS_LABELS[status]}
        </span>
      }
    >
      <p className="flex items-baseline gap-3">
        <span className="text-num-lg">
          {hp.current}
          <span className="text-num-md text-text-muted"> / {hp.max}</span>
        </span>
        <span className={`text-data ${hp.temp > 0 ? 'text-hp-temp' : 'text-text-muted'}`}>Temporários: {hp.temp}</span>
      </p>

      {/* decorativa: os números e o estado já estão escritos */}
      <div aria-hidden="true" className="mt-2 mb-3 flex h-2.5 overflow-hidden rounded-full border border-border bg-surface-sunken">
        <span className={`transition-[width] duration-base ${bar}`} style={{ width: `${fraction.current * 100}%` }} />
        <span className="bg-hp-temp transition-[width] duration-base" style={{ width: `${fraction.temp * 100}%` }} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-data">
        <span className="text-text-muted">Dados de vida</span>
        {classes.map((entry) => {
          const total = hitDiceTotal(entry)
          return (
            <span key={entry.id} className="inline-flex items-center gap-1 font-semibold">
              {classes.length > 1 && <span className="font-normal">{entry.name || 'Classe sem nome'}</span>}
              <span className="inline-flex items-center">
                {remaining(total.value, entry.hitDiceUsed)}/<DerivedValue derived={total} />
              </span>
              d{entry.hitDie}
              <OverrideNote derived={total} />
            </span>
          )
        })}
      </div>
    </Panel>
  )
}
