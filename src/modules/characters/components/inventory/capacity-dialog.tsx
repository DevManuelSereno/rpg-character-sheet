'use client'

import { CheckField, TextField } from '../../../../components/ui/field'
import { updateCapacity } from '../../actions/inventory'
import { abilityScore } from '../../calc/abilities'
import { KG_PER_STRENGTH, carryingCapacity } from '../../calc/inventory'
import { formatWeight } from '../../calc/units'
import { capacityToForm, readCapacity } from '../../forms/item'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block } from '../adjust/adjust-dialog'
import { useAdjustment } from '../adjust/use-adjustment'

export function CapacityDialog({ onClose }: { onClose: () => void }) {
  const { sheet } = useSheet()
  const { capacityOverride, countCoins } = sheet.inventory
  const unit = sheet.settings.weightUnit
  const capacity = carryingCapacity(sheet)
  const { form, errors, set, submit } = useAdjustment({
    initial: () => capacityToForm(capacityOverride, capacity.calculated, countCoins, unit),
    read: (current): { value: number | null; errors: Record<string, string> } => {
      const read = readCapacity(current, unit, capacityOverride)
      return 'error' in read ? { value: null, errors: { capacity: read.error } } : { value: read.capacityOverride, errors: {} }
    },
    save: (current, read, latest) => updateCapacity(current, { capacityOverride: read.value, countCoins: latest.countCoins }),
    onClose,
  })

  return (
    <AdjustDialog title="Capacidade de carga" errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="A conta">
        <dl className="flex flex-col gap-1 text-data">
          <div className="flex justify-between gap-2">
            <dt>Força</dt>
            <dd>{abilityScore(sheet, 'str').value}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Cada ponto carrega</dt>
            <dd>{formatWeight(KG_PER_STRENGTH, unit)}</dd>
          </div>
          <div className="flex justify-between gap-2 font-semibold">
            <dt>Capacidade calculada</dt>
            <dd className="text-title">{formatWeight(capacity.calculated, unit)}</dd>
          </div>
        </dl>
      </Block>
      <CheckField label="Usar uma capacidade minha" checked={form.custom} onChange={(e) => set('custom', e.target.checked)} />
      {form.custom && (
        <TextField
          label="Minha capacidade"
          inputMode="decimal"
          placeholder="60 kg ou 130 lb"
          value={form.text}
          error={errors.capacity}
          onChange={(e) => set('text', e.target.value)}
        />
      )}
      <CheckField
        label="Somar o peso das moedas (100 moedas = 1 kg)"
        checked={form.countCoins}
        onChange={(e) => set('countCoins', e.target.checked)}
      />
    </AdjustDialog>
  )
}
