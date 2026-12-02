'use client'

import { TextField } from '../../../../components/ui/field'
import { updateCasting } from '../../actions/spells'
import { spellcasting } from '../../calc/spells'
import { formatModifier } from '../../calc/units'
import { castingToForm, readCasting } from '../../forms/casting'
import { ABILITY_LABELS } from '../../labels'
import type { ClassEntry } from '../../schema/identity'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block } from '../adjust/adjust-dialog'
import { CalcList } from '../adjust/calc-list'
import { OverrideFields } from '../adjust/override-fields'
import { useAdjustment } from '../adjust/use-adjustment'

type Props = { entry: ClassEntry; onClose: () => void }

const formatDc = (value: number) => String(value)

export function CastingDialog({ entry, onClose }: Props) {
  const { sheet } = useSheet()
  const casting = entry.casting!
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => castingToForm(casting),
    read: (current) => readCasting(current, casting),
    save: (current, read) => updateCasting(current, entry.id, read.value),
    onClose,
  })
  const derived = spellcasting(updateCasting(sheet, entry.id, result.value), entry.id)!
  const names = { ability: `Modificador de ${ABILITY_LABELS[casting.ability].name}` }

  return (
    <AdjustDialog title={`Conjuração de ${entry.name || 'classe sem nome'}`} errors={errors} onApply={submit} onClose={onClose}>
      <p className="text-label text-text-muted">O atributo de conjuração se muda na identidade.</p>
      <Block legend="CD das magias">
        <CalcList derived={derived.dc} format={formatDc} formatPart={(key, value) => (key === 'base' ? String(value) : formatModifier(value))} partNames={names} />
        <OverrideFields
          value={form.dcOverride}
          calculated={derived.dc.calculated}
          error={errors.dcOverride}
          label="Usar uma CD minha"
          fieldLabel="Minha CD"
          onChange={(value) => set('dcOverride', value)}
        />
      </Block>
      <Block legend="Ataque de magia">
        <CalcList derived={derived.attack} partNames={names} />
        <OverrideFields
          value={form.attackOverride}
          calculated={derived.attack.calculated}
          error={errors.attackOverride}
          label="Usar um bônus de ataque meu"
          fieldLabel="Meu bônus"
          onChange={(value) => set('attackOverride', value)}
        />
      </Block>
      <TextField
        label="Limite de magias preparadas (opcional)"
        inputMode="numeric"
        value={form.maxPrepared}
        error={errors.maxPrepared}
        onChange={(e) => set('maxPrepared', e.target.value)}
      />
    </AdjustDialog>
  )
}
