'use client'

import { CheckField, TextArea, TextField } from '../../../../components/ui/field'
import { updateAbility } from '../../actions/adjustments'
import { abilityModifier, abilityScore, savingThrow } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { abilityToForm, readAbility } from '../../forms/adjustments'
import { ABILITY_LABELS } from '../../labels'
import type { Ability } from '../../schema/common'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block, FIELD_GRID } from './adjust-dialog'
import { CalcList } from './calc-list'
import { OverrideFields } from './override-fields'
import { useAdjustment } from './use-adjustment'

export function AbilityDialog({ ability, onClose }: { ability: Ability; onClose: () => void }) {
  const { sheet } = useSheet()
  const entry = sheet.abilities[ability]
  const { name } = ABILITY_LABELS[ability]
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => abilityToForm(entry),
    read: (current) => readAbility(current, entry),
    save: (current, read) => updateAbility(current, ability, read.value),
    onClose,
  })

  const preview = updateAbility(sheet, ability, result.value)
  const score = abilityScore(preview, ability)
  const save = savingThrow(preview, ability)

  return (
    <AdjustDialog title={name} errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Valor do atributo">
        <div className={FIELD_GRID}>
          <TextField
            label="Base"
            inputMode="numeric"
            value={form.base}
            error={errors.base}
            onChange={(e) => set('base', e.target.value)}
          />
          <TextField
            label="Outros bônus"
            inputMode="numeric"
            value={form.bonus}
            error={errors.bonus}
            onChange={(e) => set('bonus', e.target.value)}
          />
        </div>
        <CalcList derived={score} format={String} formatPart={(_, value) => String(value)} />
        <OverrideFields
          value={form.override}
          calculated={score.calculated}
          error={errors.override}
          onChange={(value) => set('override', value)}
        />
        <p className="text-label text-text-muted">
          Modificador: <b className="text-text">{formatModifier(abilityModifier(score.value))}</b>
        </p>
      </Block>

      <Block legend="Salvaguarda">
        <div className={FIELD_GRID}>
          <CheckField
            label="Proficiente"
            checked={form.saveProficient}
            onChange={(e) => set('saveProficient', e.target.checked)}
          />
          <TextField
            label="Outro bônus"
            inputMode="numeric"
            value={form.saveBonus}
            error={errors.saveBonus}
            onChange={(e) => set('saveBonus', e.target.value)}
          />
        </div>
        <CalcList derived={save} partNames={{ ability: `Modificador de ${name}` }} />
        <OverrideFields
          label="Usar uma salvaguarda minha"
          fieldLabel="Minha salvaguarda"
          value={form.saveOverride}
          calculated={save.calculated}
          error={errors.saveOverride}
          onChange={(value) => set('saveOverride', value)}
        />
      </Block>

      <TextArea label="Notas" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
    </AdjustDialog>
  )
}
