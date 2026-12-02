'use client'

import { useState } from 'react'
import { SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeFeature, saveFeature } from '../../actions/records'
import { featureToForm, parseFeatureForm, type FeatureForm } from '../../forms/feature'
import { COST_LABELS, RULES_LABELS, SOURCE_LABELS, type CombatCost } from '../../labels'
import type { Feature } from '../../schema/combat'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type Props = {
  base: Feature
  isNew: boolean
  /** a seção em que o editor está aberto, para onde o foco volta */
  section: CombatCost
  onDone: (focusId: string, section: CombatCost) => void
  /** na aba Características o custo pode ser "nenhum", e o foco volta ao "+" da origem */
  features?: { addId: string; editId: string }
}

export function FeatureEditor({ base, isNew, section, onDone, features }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => featureToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const pencil = features?.editId ?? `edit-feature-${base.id}`

  const set = <K extends keyof FeatureForm>(field: K, value: FeatureForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    const result = parseFeatureForm(form, base)
    if (!result.ok) return setErrors(result.errors)
    // o custo pode ter mudado: o foco segue o registro para a seção nova
    const target = result.value.cost === 'none' ? section : result.value.cost
    if (apply((current) => saveFeature(current, result.value))) onDone(pencil, target)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova habilidade' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? (features?.addId ?? `add-${section}`) : pencil, section)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              note: features
                ? base.cost !== 'none' ? 'Ela também sai do Combate.' : undefined
                : 'Ela também sai de Características.',
              onConfirm: () => {
                apply((current) => removeFeature(current, base.id))
                onDone(features?.addId ?? `add-${section}`, section)
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <SelectField
          label="Custo"
          value={form.cost}
          options={features ? [['none', 'Nenhum'], ...Object.entries(COST_LABELS)] : Object.entries(COST_LABELS)}
          onChange={(e) => set('cost', e.target.value as FeatureForm['cost'])}
        />
        <SelectField
          label="Origem"
          value={form.source}
          options={Object.entries(SOURCE_LABELS)}
          onChange={(e) => set('source', e.target.value as FeatureForm['source'])}
        />
        <TextField
          label="Detalhe da origem"
          placeholder="Mago 3"
          value={form.sourceDetail}
          onChange={(e) => set('sourceDetail', e.target.value)}
        />
        <SelectField
          label="Gasta recurso"
          value={form.resourceId}
          options={[['', 'Nenhum'], ...sheet.resources.map((resource) => [resource.id, resource.name] as const)]}
          onChange={(e) => set('resourceId', e.target.value)}
        />
        <SelectField
          label="Regras"
          value={form.rules}
          options={Object.entries(RULES_LABELS)}
          onChange={(e) => set('rules', e.target.value as FeatureForm['rules'])}
        />
      </div>
      <TextArea label="Descrição" value={form.description} onChange={(e) => set('description', e.target.value)} />
    </InlineEditor>
  )
}
