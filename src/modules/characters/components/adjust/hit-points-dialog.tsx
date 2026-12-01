'use client'

import { TriangleAlert } from 'lucide-react'
import { SelectField, TextField } from '../../../../components/ui/field'
import { hitPointsToForm, readHitPoints, type HitDiceForm } from '../../forms/adjustments'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block, FIELD_GRID } from './adjust-dialog'
import { useAdjustment } from './use-adjustment'

const DICE = ['6', '8', '10', '12'].map((sides) => [sides, `d${sides}`] as const)

export function HitPointsDialog({ onClose }: { onClose: () => void }) {
  const { sheet } = useSheet()
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => hitPointsToForm(sheet),
    read: (current) => readHitPoints(current, sheet),
    // lê de novo sobre a ficha atual, para só gravar o que o diálogo mudou
    save: (current, _, typed) => readHitPoints(typed, current).value,
    onClose,
  })

  const setDice = (index: number, change: Partial<HitDiceForm>) =>
    set('dice', form.dice.map((dice, at) => (at === index ? { ...dice, ...change } : dice)))

  return (
    <AdjustDialog title="Pontos de vida" errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Máximo">
        <TextField
          label="PV máximos"
          inputMode="numeric"
          value={form.max}
          error={errors.max}
          onChange={(e) => set('max', e.target.value)}
        />
        <p className="text-label text-text-muted">0 deixa a ficha sem PV definido.</p>
      </Block>

      {form.dice.map((dice, index) => (
        <Block key={dice.classId} legend={`Dados de vida: ${dice.name}`}>
          <div className={FIELD_GRID}>
            <SelectField
              label="Dado"
              value={dice.hitDie}
              options={DICE}
              onChange={(e) => setDice(index, { hitDie: e.target.value })}
            />
            <TextField
              label="Total"
              inputMode="numeric"
              value={dice.total}
              error={errors[`dice.${index}.total`]}
              onChange={(e) => setDice(index, { total: e.target.value })}
            />
            <TextField
              label="Gastos"
              inputMode="numeric"
              value={dice.used}
              error={errors[`dice.${index}.used`]}
              onChange={(e) => setDice(index, { used: e.target.value })}
            />
          </div>
        </Block>
      ))}
      <p className="text-label text-text-muted">Uma linha por classe da identidade.</p>

      {/* avisa e não impede */}
      <div role="status">
        {result.warnings.map((warning) => (
          <p key={warning} className="flex items-center gap-2 text-label text-save-pending">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            {warning}
          </p>
        ))}
      </div>
    </AdjustDialog>
  )
}
