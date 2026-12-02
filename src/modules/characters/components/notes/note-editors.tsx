'use client'

import { useState } from 'react'
import { SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { notesIn, removeCategory, removeNote, saveCategory, moveCategory, saveNote, type Category, type Note } from '../../actions/story'
import { noteToForm, parseCategoryForm, parseNoteForm, type NoteForm } from '../../forms/story'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type NoteProps = { base: Note; isNew: boolean; onDone: (focusId: string) => void }

export function NoteEditor({ base, isNew, onDone }: NoteProps) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState(() => noteToForm(base))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const categories = sheet.story.noteCategories
  const pencil = `edit-note-${base.id}`
  const addId = `add-note-${base.categoryId}`

  const set = <K extends keyof NoteForm>(field: K, value: NoteForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    const result = parseNoteForm(form, base, categories.map((category) => category.id))
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveNote(current, result.value))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova anotação' : `Editar ${base.title}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? addId : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.title,
              onConfirm: () => {
                apply((current) => removeNote(current, base.id))
                onDone(addId)
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-start gap-3">
        <TextField label="Título" value={form.title} error={errors.title} onChange={(e) => set('title', e.target.value)} />
        <SelectField
          label="Categoria"
          value={form.categoryId}
          error={errors.categoryId}
          options={categories.map((category) => [category.id, category.name] as const)}
          onChange={(e) => set('categoryId', e.target.value)}
        />
      </div>
      <TextArea label="Texto" rows={6} value={form.text} onChange={(e) => set('text', e.target.value)} />
    </InlineEditor>
  )
}

type CategoryProps = { base: Category; isNew: boolean; onDone: (focusId: string) => void }

export function CategoryEditor({ base, isNew, onDone }: CategoryProps) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const categories = sheet.story.noteCategories
  const total = isNew ? categories.length + 1 : categories.length
  const at = categories.findIndex((category) => category.id === base.id)
  const [name, setName] = useState(base.name)
  const [position, setPosition] = useState(String(isNew ? total : at + 1))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const pencil = `edit-category-${base.id}`
  const count = isNew ? 0 : notesIn(sheet, base.id).length

  function submit() {
    const result = parseCategoryForm({ name, position }, total)
    if (!result.ok) return setErrors(result.errors)
    const saved = apply((current) =>
      moveCategory(saveCategory(current, { ...base, name: result.value.name }), base.id, result.value.position),
    )
    if (saved) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova categoria' : `Editar a categoria ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? 'new-category' : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              note: count > 0 ? `Leva junto ${count === 1 ? 'a anotação dela' : `as ${count} anotações dela`}.` : undefined,
              onConfirm: () => {
                apply((current) => removeCategory(current, base.id))
                onDone('new-category')
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-start gap-3">
        <TextField
          label="Nome da categoria"
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value)
            setErrors({})
          }}
        />
        <SelectField
          label="Posição"
          value={position}
          error={errors.position}
          options={Array.from({ length: total }, (_, index) => [String(index + 1), `${index + 1}ª`] as const)}
          onChange={(e) => {
            setPosition(e.target.value)
            setErrors({})
          }}
        />
      </div>
    </InlineEditor>
  )
}
