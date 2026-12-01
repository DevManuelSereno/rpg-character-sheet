'use client'

import { TextArea, TextField } from '../../../../components/ui/field'
import { updateModifier } from '../../actions/adjustments'
import { initiative } from '../../calc/abilities'
import { armorClass } from '../../calc/defense'
import { formatModifier } from '../../calc/units'
import { modifierToForm, readModifier } from '../../forms/adjustments'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block } from './adjust-dialog'
import { CalcList } from './calc-list'
import { OverrideFields } from './override-fields'
import { useAdjustment } from './use-adjustment'

const DEXTERITY = 'Modificador de Destreza'

const KINDS = {
  armorClass: {
    title: 'Classe de Armadura',
    derive: armorClass,
    // a CA é um número, não um modificador
    format: String,
    // só a base e a armadura são valores; o resto soma
    formatPart: (key: string, value: number) => (key === 'base' || key === 'armor' ? String(value) : formatModifier(value)),
    partNames: { base: 'Base sem armadura', ability: DEXTERITY },
    hint: 'Armadura e escudo vêm do que está equipado no Inventário.',
  },
  initiative: {
    title: 'Iniciativa',
    derive: initiative,
    format: formatModifier,
    formatPart: (_: string, value: number) => formatModifier(value),
    partNames: { ability: DEXTERITY },
    hint: null,
  },
}

type Props = { which: keyof typeof KINDS; onClose: () => void }

export function ModifierDialog({ which, onClose }: Props) {
  const { sheet } = useSheet()
  const entry = sheet.combat[which]
  const kind = KINDS[which]
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => modifierToForm(entry),
    read: (current) => readModifier(current, entry),
    save: (current, read) => updateModifier(current, which, read.value),
    onClose,
  })
  const derived = kind.derive(updateModifier(sheet, which, result.value))

  return (
    <AdjustDialog title={kind.title} errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Cálculo">
        <CalcList derived={derived} format={kind.format} formatPart={kind.formatPart} partNames={kind.partNames} />
        <TextField
          label="Outro bônus"
          inputMode="numeric"
          value={form.bonus}
          error={errors.bonus}
          onChange={(e) => set('bonus', e.target.value)}
        />
        {kind.hint && <p className="text-label text-text-muted">{kind.hint}</p>}
        <OverrideFields
          value={form.override}
          calculated={derived.calculated}
          error={errors.override}
          onChange={(value) => set('override', value)}
        />
      </Block>
      <TextArea label="Notas" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
    </AdjustDialog>
  )
}
