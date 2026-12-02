'use client'

import { CircleCheck, TriangleAlert } from 'lucide-react'
import { AdjustButton } from '../adjust/adjust-button'
import { NumberField } from '../../../../components/ui/number-field'
import { setCoin } from '../../actions/inventory'
import { carryingCapacity, loadStatus, totalWeightKg, type LoadStatus } from '../../calc/inventory'
import { formatWeight } from '../../calc/units'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { parseAmount } from '../../forms/numbers'
import { COIN_LABELS } from '../../labels'
import { CoinSchema } from '../../schema/inventory'
import { useSheet } from '../../state/sheet-provider'
import { CapacityDialog } from './capacity-dialog'

const COINS = CoinSchema.options

const STATUS: Record<LoadStatus, { text: string; bar: string; tone: string }> = {
  ok: { text: 'Dentro da capacidade', bar: 'bg-load-ok', tone: 'text-text-muted' },
  near: { text: 'Perto do limite', bar: 'bg-load-near', tone: 'text-text-muted' },
  over: { text: 'Acima da capacidade', bar: 'bg-load-over', tone: 'text-damage' },
}

/** o texto diz o estado; a cor da barra só reforça */
export function MoneyPanel() {
  const { sheet, apply } = useSheet()
  const unit = sheet.settings.weightUnit
  const weight = totalWeightKg(sheet)
  const capacity = carryingCapacity(sheet)
  const status = loadStatus(weight, capacity.value)
  const Icon = status === 'over' || status === 'near' ? TriangleAlert : CircleCheck
  const fill = capacity.value > 0 ? Math.min(100, (weight / capacity.value) * 100) : 100

  return (
    <section aria-labelledby="money-title" className="flex flex-col gap-3 border-b border-border px-4 py-3">
      <h2 id="money-title" className="font-display text-short text-title">
        Moedas e carga
      </h2>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {COINS.map((coin) => (
          <div key={coin} className="flex flex-col gap-1">
            <span className="text-label text-text-muted">
              {COIN_LABELS[coin].name} ({COIN_LABELS[coin].short})
            </span>
            <NumberField
              label={COIN_LABELS[coin].name}
              value={sheet.inventory.coins[coin]}
              min={0}
              max={null}
              parse={parseAmount}
              onChange={(value) => apply((current) => setCoin(current, coin, value))}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-data">
        <span>
          Carga{' '}
          <b className="text-num-md">
            {formatWeight(weight, unit)} / <DerivedValue derived={capacity} format={(kg) => formatWeight(kg, unit)} />
          </b>
          <OverrideNote derived={capacity} format={(kg) => formatWeight(kg, unit)} />
        </span>
        <span className={`flex items-center gap-1 ${STATUS[status].tone}`}>
          <Icon className="size-4" aria-hidden="true" />
          {STATUS[status].text}
        </span>
        <AdjustButton label="Ajustar a capacidade de carga" dialog={(close) => <CapacityDialog onClose={close} />} />
      </div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-sunken">
        <div className={`h-full ${STATUS[status].bar}`} style={{ width: `${fill}%` }} />
      </div>
    </section>
  )
}
