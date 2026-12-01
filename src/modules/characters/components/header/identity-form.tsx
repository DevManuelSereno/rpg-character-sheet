'use client'

import { Plus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { SelectField, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { saveIdentity } from '../../actions/adjustments'
import { identityToForm, newClassForm, parseIdentityForm, type ClassForm, type IdentityForm } from '../../forms/identity'
import { ABILITY_LABELS, RULES_LABELS } from '../../labels'
import { ABILITIES } from '../../schema/common'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

const castingOptions = [
  ['', 'Não conjura'] as const,
  ...ABILITIES.map((ability) => [ability, ABILITY_LABELS[ability].name] as const),
]

type TextKey = Exclude<keyof IdentityForm, 'classes'>

const FIELDS = 'grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] items-start gap-3'

export function IdentityEditor({ onDone }: { onDone: () => void }) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const { identity } = sheet
  const [form, setForm] = useState(() => identityToForm(identity))
  const [errors, setErrors] = useState<Record<string, string>>({})
  // o nome da classe recém-criada recebe o foco quando aparecer
  const newClass = useRef<string | null>(null)

  // mexer apaga os avisos: eles valem para o que foi mandado salvar
  const set = <K extends keyof IdentityForm>(field: K, value: IdentityForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }
  const setClass = (id: string, change: Partial<ClassForm>) =>
    set('classes', form.classes.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)))

  const text = (field: TextKey, label: string, numeric = false) => (
    <TextField
      label={label}
      inputMode={numeric ? 'numeric' : undefined}
      value={form[field]}
      error={errors[field]}
      onChange={(e) => set(field, e.target.value)}
    />
  )

  function submit() {
    const result = parseIdentityForm(form, identity, () => newId())
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveIdentity(current, result.value))) onDone()
  }

  return (
    <InlineEditor
      label="Editar a identidade"
      isDraft={false}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={onDone}
    >
      <div className={FIELDS}>
        {text('name', 'Nome')}
        {text('playerName', 'Nome do jogador')}
        {text('pronouns', 'Pronomes')}
        {text('alignment', 'Tendência')}
      </div>

      {form.classes.map((entry, index) => (
        <fieldset key={entry.id} className="flex items-start gap-2 rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Classe {index + 1}</legend>
          <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fit,minmax(120px,1fr))] items-start gap-3">
            <TextField
              ref={(node) => {
                if (node && newClass.current === entry.id) {
                  newClass.current = null
                  node.focus()
                }
              }}
              label="Classe"
              value={entry.name}
              onChange={(e) => setClass(entry.id, { name: e.target.value })}
            />
            <TextField
              label="Subclasse"
              value={entry.subclass}
              onChange={(e) => setClass(entry.id, { subclass: e.target.value })}
            />
            <TextField
              label="Nível"
              inputMode="numeric"
              value={entry.level}
              error={errors[`classes.${index}.level`]}
              onChange={(e) => setClass(entry.id, { level: e.target.value })}
            />
            <SelectField
              label="Regras"
              value={entry.rules}
              options={Object.entries(RULES_LABELS)}
              onChange={(e) => setClass(entry.id, { rules: e.target.value as ClassForm['rules'] })}
            />
            <SelectField
              label="Conjuração"
              value={entry.casting}
              options={castingOptions}
              onChange={(e) => setClass(entry.id, { casting: e.target.value as ClassForm['casting'] })}
            />
          </div>
          {form.classes.length > 1 && (
            <Button
              variant="ghost"
              className="self-end"
              aria-label={`Remover a classe ${entry.name.trim() || index + 1}`}
              onClick={(event) => {
                // o botão some junto com a classe: o foco vai para o de acrescentar
                event.currentTarget.closest('form')?.querySelector<HTMLElement>('[data-add-class]')?.focus()
                set('classes', form.classes.filter((other) => other.id !== entry.id))
                editor.change()
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </fieldset>
      ))}
      <Button
        data-add-class
        className="self-start"
        onClick={() => {
          const id = newId()
          newClass.current = id
          set('classes', [...form.classes, newClassForm(id, sheet.settings.defaultRules)])
          editor.change()
        }}
      >
        <Plus className="size-4" aria-hidden="true" />
        Adicionar classe
      </Button>

      <div className={FIELDS}>
        {text('species', 'Espécie')}
        {text('subspecies', 'Subespécie')}
        {text('background', 'Antecedente')}
        {text('xp', 'XP atual', true)}
        {text('xpNext', 'XP do próximo nível', true)}
      </div>
    </InlineEditor>
  )
}
