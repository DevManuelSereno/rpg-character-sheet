'use client'

import { TextArea, TextField } from '../../../../components/ui/field'
import { updateSpeed } from '../../actions/adjustments'
import { walkSpeed } from '../../calc/defense'
import { formatDistance } from '../../calc/units'
import { readSpeed, speedToForm, type SpeedForm } from '../../forms/adjustments'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block, FIELD_GRID } from './adjust-dialog'
import { useAdjustment } from './use-adjustment'

export function SpeedDialog({ onClose }: { onClose: () => void }) {
  const { sheet } = useSheet()
  const { speed } = sheet.combat
  const unit = sheet.settings.distanceUnit
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => speedToForm(speed, unit),
    read: (current) => readSpeed(current, speed, unit),
    save: (current, read) => updateSpeed(current, read.value),
    onClose,
  })
  const total = formatDistance(walkSpeed(updateSpeed(sheet, result.value)), unit)

  const field = (name: keyof SpeedForm, label: string) => (
    <TextField label={label} value={form[name]} error={errors[name]} onChange={(e) => set(name, e.target.value)} />
  )

  return (
    <AdjustDialog title="Deslocamento" errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Caminhada">
        <div className={FIELD_GRID}>
          {field('walk', 'Base')}
          {field('bonus', 'Outro bônus')}
        </div>
        <p className="flex justify-between gap-2 text-data font-semibold">
          Total <span className="text-title">{total}</span>
        </p>
      </Block>
      <Block legend="Outros (0 = não tem)">
        <div className={FIELD_GRID}>
          {field('fly', 'Voo')}
          {field('swim', 'Natação')}
          {field('climb', 'Escalada')}
        </div>
        <p className="text-label text-text-muted">Aceita m, ft ou qd.</p>
      </Block>
      <TextArea label="Notas" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
    </AdjustDialog>
  )
}
