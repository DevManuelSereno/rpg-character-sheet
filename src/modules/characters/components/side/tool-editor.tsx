'use client'

import { useState } from 'react'
import { SelectField, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeTool, saveTool, type Tool } from '../../actions/traits'
import { toolBonus } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { parseToolForm, previewTool, toolToForm, type ToolForm } from '../../forms/tool'
import { ABILITY_LABELS, PROFICIENCY_LABELS, capitalized } from '../../labels'
import { ABILITIES } from '../../schema/common'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { OverrideFields } from '../adjust/override-fields'

const abilityOptions = ABILITIES.map((ability) => [ability, ABILITY_LABELS[ability].name] as const)
const levelOptions = ([0, 1, 2] as const).map((level) => [String(level), capitalized(PROFICIENCY_LABELS[level])] as const)

type Props = { base: Tool; isNew: boolean; onDone: (focusId: string) => void }

export function ToolEditor({ base, isNew, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => toolToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const pencil = `edit-tool-${base.id}`
  const bonus = toolBonus(saveTool(sheet, previewTool(form, base)), base.id)!

  const set = <K extends keyof ToolForm>(field: K, value: ToolForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    const result = parseToolForm(form, base)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveTool(current, result.value))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova ferramenta' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? 'add-tool' : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              onConfirm: () => {
                apply((current) => removeTool(current, base.id))
                onDone('add-tool')
              },
            }
      }
    >
      <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
      <SelectField
        label="Atributo"
        value={form.ability}
        options={abilityOptions}
        onChange={(e) => set('ability', e.target.value as ToolForm['ability'])}
      />
      <SelectField
        label="Proficiência"
        value={String(form.level)}
        options={levelOptions}
        onChange={(e) => set('level', Number(e.target.value) as ToolForm['level'])}
      />
      <TextField
        label="Outro bônus"
        inputMode="numeric"
        value={form.bonus}
        error={errors.bonus}
        onChange={(e) => set('bonus', e.target.value)}
      />
      <p className="flex justify-between gap-2 text-data">
        Bônus calculado <b className="text-title">{formatModifier(bonus.calculated)}</b>
      </p>
      <OverrideFields
        value={form.override}
        calculated={bonus.calculated}
        error={errors.override}
        onChange={(value) => set('override', value)}
      />
    </InlineEditor>
  )
}
