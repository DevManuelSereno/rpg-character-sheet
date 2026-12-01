'use client'

import { CircleDashed, Heart, HeartCrack, Moon, Skull, Tent, TriangleAlert, type LucideIcon } from 'lucide-react'
import { NumberField } from '../../../../components/ui/number-field'
import { Panel } from '../../../../components/ui/panel'
import { currentHpCeiling, setCurrentHp } from '../../actions/hit-points'
import { longRest, shortRest } from '../../actions/rest'
import { Button } from '../../../../components/ui/button'
import { hitDiceTotal } from '../../calc/abilities'
import { hitPointBar, hitPointStatus, type HitPointStatus } from '../../calc/defense'
import { remaining } from '../../calc/derived'
import { parseInteger } from '../../forms/numbers'
import { HIT_POINT_STATUS_LABELS } from '../../labels'
import { useSheet } from '../../state/sheet-provider'
import { AdjustButton } from '../adjust/adjust-button'
import { HitPointsDialog } from '../adjust/hit-points-dialog'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { DeathSaves } from './death-saves'
import { HitPointChange } from './hit-point-change'

// o texto do estado crítico usa a cor de dano, que tem mais contraste que a da barra
const STATUS: Record<HitPointStatus, { icon: LucideIcon; text: string; bar: string }> = {
  unset: { icon: CircleDashed, text: 'text-text-muted', bar: '' },
  healthy: { icon: Heart, text: 'text-hp-full', bar: 'bg-hp-full' },
  wounded: { icon: HeartCrack, text: 'text-hp-wounded', bar: 'bg-hp-wounded' },
  critical: { icon: TriangleAlert, text: 'text-damage', bar: 'bg-hp-critical' },
  down: { icon: Skull, text: 'text-damage', bar: 'bg-hp-critical' },
}

export function HitPointsCard() {
  const { sheet, apply } = useSheet()
  const { hp } = sheet.combat
  const { classes } = sheet.identity
  const status = hitPointStatus(hp)
  const { icon: Icon, text, bar } = STATUS[status]
  const fraction = hitPointBar(hp)

  return (
    <Panel
      title="Pontos de vida"
      aside={
        <div className="flex items-center gap-2">
          <span role="status" className={`flex items-center gap-1 text-label ${text}`}>
            <Icon className="size-4" aria-hidden="true" />
            {HIT_POINT_STATUS_LABELS[status]}
          </span>
          <AdjustButton
            label="Ajustar pontos de vida e dados de vida"
            dialog={(close) => <HitPointsDialog onClose={close} />}
          />
        </div>
      }
    >
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
        <NumberField
          label="Pontos de vida atuais"
          value={hp.current}
          min={0}
          max={currentHpCeiling(hp)}
          parse={parseInteger}
          onChange={(value) => apply((current) => setCurrentHp(current, value))}
        />
        <span className="flex h-9 items-center gap-3">
          <span className="text-num-md text-text-muted">/ {hp.max}</span>
          <span className={`text-data ${hp.temp > 0 ? 'text-hp-temp' : 'text-text-muted'}`}>Temporários: {hp.temp}</span>
        </span>
      </div>

      {/* decorativa: os números e o estado já estão escritos */}
      <div aria-hidden="true" className="mt-2 mb-3 flex h-2.5 overflow-hidden rounded-full border border-border bg-surface-sunken">
        <span className={`transition-[width] duration-base ${bar}`} style={{ width: `${fraction.current * 100}%` }} />
        <span className="bg-hp-temp transition-[width] duration-base" style={{ width: `${fraction.temp * 100}%` }} />
      </div>
      {status === 'unset' && (
        <p className="mb-3 text-label text-text-muted">Defina o PV máximo na engrenagem deste painel.</p>
      )}

      <HitPointChange />
      {status === 'down' && <DeathSaves />}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-soft pt-3 text-data">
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
        <span className="ml-auto flex gap-1">
          <Button variant="ghost" onClick={() => apply(shortRest)}>
            <Tent className="size-4" aria-hidden="true" />
            Descanso curto
          </Button>
          <Button variant="ghost" onClick={() => apply(longRest)}>
            <Moon className="size-4" aria-hidden="true" />
            Descanso longo
          </Button>
        </span>
      </div>
    </Panel>
  )
}
