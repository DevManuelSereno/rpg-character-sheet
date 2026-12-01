'use client'

import { useState } from 'react'
import { TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeMastery, saveMastery, setMasteryMax } from '../../actions/records'
import { masteryToForm, parseMasteryForm, parseMasteryMax } from '../../forms/mastery'
import type { CharacterSheet } from '../../schema/sheet'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type Mastery = CharacterSheet['mastery']['items'][number]
type Done = (focusId: string) => void

export function MasteryEditor({ base, isNew, onDone }: { base: Mastery; isNew: boolean; onDone: Done }) {
  const { apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => masteryToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (change: Partial<typeof form>) => {
    setForm((current) => ({ ...current, ...change }))
    setErrors({})
  }

  function submit() {
    const result = parseMasteryForm(form, base)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveMastery(current, result.value))) onDone(`edit-mastery-${base.id}`)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova maestria' : `Editar a maestria de ${base.weapon}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? 'add-mastery' : `edit-mastery-${base.id}`)}
      remove={
        isNew
          ? undefined
          : {
              name: base.weapon,
              onConfirm: () => {
                apply((current) => removeMastery(current, base.id))
                onDone('add-mastery')
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <TextField
          label="Arma"
          value={form.weapon}
          error={errors.weapon}
          onChange={(e) => set({ weapon: e.target.value })}
        />
        <TextField
          label="Propriedade de maestria"
          value={form.property}
          error={errors.property}
          onChange={(e) => set({ property: e.target.value })}
        />
      </div>
    </InlineEditor>
  )
}

export function MasteryMaxEditor({ onDone }: { onDone: Done }) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [text, setText] = useState(() => String(sheet.mastery.max ?? ''))
  const [errors, setErrors] = useState<Record<string, string>>({})

  function submit() {
    const result = parseMasteryMax(text)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => setMasteryMax(current, result.value))) onDone('mastery-limit')
  }

  return (
    <InlineEditor
      label="Limite de maestrias"
      isDraft={false}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone('mastery-limit')}
    >
      <div className="max-w-64">
        <TextField
          label="Limite de maestrias (opcional)"
          inputMode="numeric"
          value={text}
          error={errors.max}
          onChange={(e) => {
            setText(e.target.value)
            setErrors({})
          }}
        />
      </div>
    </InlineEditor>
  )
}
