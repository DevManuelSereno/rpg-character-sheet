'use client'

import { SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { updateSkill } from '../../actions/adjustments'
import { skillBonus } from '../../calc/abilities'
import { readSkill, skillToForm, type SkillForm } from '../../forms/adjustments'
import { ABILITY_LABELS, PROFICIENCY_LABELS, SKILL_LABELS, capitalized } from '../../labels'
import { ABILITIES } from '../../schema/common'
import type { SkillId } from '../../schema/stats'
import { useSheet } from '../../state/sheet-provider'
import { AdjustDialog, Block, FIELD_GRID } from './adjust-dialog'
import { CalcList } from './calc-list'
import { OverrideFields } from './override-fields'
import { useAdjustment } from './use-adjustment'

const abilityOptions = ABILITIES.map((ability) => [ability, ABILITY_LABELS[ability].name] as const)
const levelOptions = ([0, 1, 2] as const).map((level) => [String(level), capitalized(PROFICIENCY_LABELS[level])] as const)

export function SkillDialog({ skill, onClose }: { skill: SkillId; onClose: () => void }) {
  const { sheet } = useSheet()
  const entry = sheet.skills[skill]
  const { form, errors, result, set, submit } = useAdjustment({
    initial: () => skillToForm(entry),
    read: (current) => readSkill(current, entry),
    save: (current, read) => updateSkill(current, skill, read.value),
    onClose,
  })
  const bonus = skillBonus(updateSkill(sheet, skill, result.value), skill)

  return (
    <AdjustDialog title={SKILL_LABELS[skill]} errors={errors} onApply={submit} onClose={onClose}>
      <Block legend="Cálculo">
        <div className={FIELD_GRID}>
          <SelectField
            label="Atributo"
            value={form.ability}
            options={abilityOptions}
            onChange={(e) => set('ability', e.target.value as SkillForm['ability'])}
          />
          <SelectField
            label="Proficiência"
            value={String(form.level)}
            options={levelOptions}
            onChange={(e) => set('level', Number(e.target.value) as SkillForm['level'])}
          />
          <TextField
            label="Outro bônus"
            inputMode="numeric"
            value={form.bonus}
            error={errors.bonus}
            onChange={(e) => set('bonus', e.target.value)}
          />
        </div>
        <CalcList derived={bonus} partNames={{ ability: `Modificador de ${ABILITY_LABELS[form.ability].name}` }} />
        <OverrideFields
          value={form.override}
          calculated={bonus.calculated}
          error={errors.override}
          onChange={(value) => set('override', value)}
        />
      </Block>
      <TextArea label="Notas" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
    </AdjustDialog>
  )
}
