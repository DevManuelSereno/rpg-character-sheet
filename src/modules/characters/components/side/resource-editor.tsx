'use client'

import { useState } from 'react'
import { SelectField, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeResource, resourceUsers, saveResource } from '../../actions/records'
import { parseResourceForm, resourceToForm, type ResourceForm } from '../../forms/resource'
import { RECOVER_OPTIONS } from '../../labels'
import type { Resource } from '../../schema/combat'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type Props = { base: Resource; isNew: boolean; onDone: (focusId: string) => void }

export function ResourceEditor({ base, isNew, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => resourceToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const users = resourceUsers(sheet, base.id)
  const pencil = `edit-resource-${base.id}`

  const set = <K extends keyof ResourceForm>(field: K, value: ResourceForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    // os usos gastos vêm da ficha de agora: os marcadores continuam clicáveis com o editor aberto
    const current = sheet.resources.find((resource) => resource.id === base.id) ?? base
    const result = parseResourceForm(form, current)
    if (!result.ok) return setErrors(result.errors)
    if (apply((latest) => saveResource(latest, result.value))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Novo recurso' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? 'add-resource' : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              note:
                users.length > 0
                  ? `Deixam de gastar este recurso: ${users.map((feature) => feature.name).join(', ')}.`
                  : undefined,
              onConfirm: () => {
                apply((current) => removeResource(current, base.id))
                onDone('add-resource')
              },
            }
      }
    >
      <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
      <TextField
        label="Total de usos"
        inputMode="numeric"
        value={form.total}
        error={errors.total}
        onChange={(e) => set('total', e.target.value)}
      />
      <SelectField
        label="Recupera em"
        value={form.recover}
        options={Object.entries(RECOVER_OPTIONS)}
        onChange={(e) => set('recover', e.target.value as ResourceForm['recover'])}
      />
    </InlineEditor>
  )
}
