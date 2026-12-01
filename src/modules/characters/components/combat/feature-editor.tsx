'use client'

import { useState } from 'react'
import { SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeFeature, saveFeature } from '../../actions/records'
import { featureToForm, parseFeatureForm, type FeatureForm } from '../../forms/feature'
import { COST_LABELS, SOURCE_LABELS, type CombatCost } from '../../labels'
import type { Feature } from '../../schema/combat'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type Props = {
  base: Feature
  isNew: boolean
  /** a seção em que o editor está aberto, para onde o foco volta */
  section: CombatCost
  onDone: (focusId: string, section: CombatCost) => void
}

export function FeatureEditor({ base, isNew, section, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => featureToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = <K extends keyof FeatureForm>(field: K, value: FeatureForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    const result = parseFeatureForm(form, base)
    if (!result.ok) return setErrors(result.errors)
    // o custo pode ter mudado: o foco segue o registro para a seção nova
    const target = result.value.cost === 'none' ? section : result.value.cost
    if (apply((current) => saveFeature(current, result.value))) onDone(`edit-feature-${base.id}`, target)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova habilidade' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? `add-${section}` : `edit-feature-${base.id}`, section)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              note: 'Ela também sai de Características.',
              onConfirm: () => {
                apply((current) => removeFeature(current, base.id))
                onDone(`add-${section}`, section)
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <SelectField
          label="Custo"
          value={form.cost}
          options={Object.entries(COST_LABELS)}
          onChange={(e) => set('cost', e.target.value as FeatureForm['cost'])}
        />
        <SelectField
          label="Origem"
          value={form.source}
          options={Object.entries(SOURCE_LABELS)}
          onChange={(e) => set('source', e.target.value as FeatureForm['source'])}
        />
        <SelectField
          label="Gasta recurso"
          value={form.resourceId}
          options={[['', 'Nenhum'], ...sheet.resources.map((resource) => [resource.id, resource.name] as const)]}
          onChange={(e) => set('resourceId', e.target.value)}
        />
      </div>
      <TextArea label="Descrição" value={form.description} onChange={(e) => set('description', e.target.value)} />
    </InlineEditor>
  )
}
