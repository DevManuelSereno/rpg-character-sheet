'use client'

import { useState } from 'react'
import { setProficiencyOverride } from '../../actions/adjustments'
import { proficiencyBonus, totalLevel } from '../../calc/abilities'
import { overrideToForm, readOverride } from '../../forms/adjustments'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block } from './adjust-dialog'
import { CalcList } from './calc-list'
import { OverrideFields } from './override-fields'

export function ProficiencyDialog({ onClose }: { onClose: () => void }) {
  const { sheet, apply } = useSheet()
  const before = sheet.combat.proficiencyBonus.override
  const [form, setForm] = useState(() => overrideToForm(before))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const derived = proficiencyBonus(sheet)

  function submit() {
    const found: Record<string, string> = {}
    const override = readOverride(form, before, 'override', found)
    if (found.override) return setErrors(found)
    if (apply((current) => setProficiencyOverride(current, override))) onClose()
  }

  return (
    <AdjustDialog title="Bônus de proficiência" errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Cálculo">
        <CalcList derived={derived} partNames={{ level: `Pelo nível total (${totalLevel(sheet)})` }} />
        <OverrideFields
          value={form}
          calculated={derived.calculated}
          error={errors.override}
          onChange={(value) => {
            setForm(value)
            setErrors({})
          }}
        />
      </Block>
    </AdjustDialog>
  )
}
