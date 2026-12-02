'use client'

import { useState } from 'react'
import { CheckField, SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeSpell, saveSpell } from '../../actions/spells'
import { parseSpellForm, spellToForm, type SpellForm } from '../../forms/spell'
import { ABILITY_LABELS, RULES_LABELS } from '../../labels'
import { ABILITIES } from '../../schema/common'
import type { Spell } from '../../schema/spells'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

const SCHOOLS = ['Abjuração', 'Adivinhação', 'Conjuração', 'Encantamento', 'Evocação', 'Ilusão', 'Necromancia', 'Transmutação']
const TIMES = ['Ação', 'Ação bônus', 'Reação', '1 minuto', '10 minutos']
export const levelName = (level: number) => (level === 0 ? 'Truques' : `${level}º círculo`)
const LEVELS = Array.from({ length: 10 }, (_, level) => [String(level), level === 0 ? 'Truque' : `${level}º`] as const)
const abilityOptions = ABILITIES.map((ability) => [ability, ABILITY_LABELS[ability].name] as const)
const RESOLUTIONS = [['none', 'Nada'], ['attack', 'Ataque de magia'], ['save', 'Salvaguarda do alvo']] as const

type Props = { base: Spell; isNew: boolean; onDone: (focusId: string) => void }

export function SpellEditor({ base, isNew, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  // a unidade de quando o editor abriu: o texto do alcance foi escrito nela
  const [unit] = useState(sheet.settings.distanceUnit)
  const [form, setForm] = useState(() => spellToForm(base, unit))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const pencil = `edit-spell-${base.id}`

  const set = <K extends keyof SpellForm>(field: K, value: SpellForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  const casters = sheet.identity.classes.filter((entry) => entry.casting || entry.id === base.classId)
  const classOptions = [
    ...casters.map((entry) => [entry.id, entry.name || 'Classe sem nome'] as const),
    ['', 'Outra origem'] as const,
  ]

  function submit() {
    const result = parseSpellForm(form, base, unit)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveSpell(current, result.value))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Nova magia' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? `add-spell-${base.level}` : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              onConfirm: () => {
                apply((current) => removeSpell(current, base.id))
                onDone(`add-spell-${base.level}`)
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-start gap-3">
        <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <SelectField label="Círculo" value={String(form.level)} options={LEVELS} onChange={(e) => set('level', Number(e.target.value))} />
        <TextField label="Escola" list="spell-schools" value={form.school} onChange={(e) => set('school', e.target.value)} />
        <SelectField label="Classe" value={form.classId} options={classOptions} onChange={(e) => set('classId', e.target.value)} />
        <SelectField
          label="Regras"
          value={form.rules}
          options={Object.entries(RULES_LABELS)}
          onChange={(e) => set('rules', e.target.value as SpellForm['rules'])}
        />
        <datalist id="spell-schools">
          {SCHOOLS.map((school) => <option key={school} value={school} />)}
        </datalist>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <TextField label="Tempo de conjuração" list="spell-times" value={form.castingTime} onChange={(e) => set('castingTime', e.target.value)} />
        <TextField label="Alcance" placeholder="18 m, 60 ft ou 4 qd" value={form.range} onChange={(e) => set('range', e.target.value)} />
        <TextField label="Alvo ou área" value={form.target} onChange={(e) => set('target', e.target.value)} />
        <TextField label="Duração" value={form.duration} onChange={(e) => set('duration', e.target.value)} />
        <datalist id="spell-times">
          {TIMES.map((time) => <option key={time} value={time} />)}
        </datalist>
      </div>

      <fieldset className="flex flex-col gap-3 rounded-sm border border-border p-3">
        <legend className="px-1 text-label font-semibold">Componentes e marcas</legend>
        <div className="flex flex-wrap gap-x-6">
          <CheckField label="Verbal" checked={form.v} onChange={(e) => set('v', e.target.checked)} />
          <CheckField label="Somático" checked={form.s} onChange={(e) => set('s', e.target.checked)} />
          <CheckField label="Material" checked={form.m} onChange={(e) => set('m', e.target.checked)} />
          <CheckField label="Concentração" checked={form.concentration} onChange={(e) => set('concentration', e.target.checked)} />
          <CheckField label="Ritual" checked={form.ritual} onChange={(e) => set('ritual', e.target.checked)} />
          {form.level > 0 && (
            <CheckField
              label="Sempre preparada"
              checked={form.alwaysPrepared}
              onChange={(e) => {
                set('alwaysPrepared', e.target.checked)
                if (e.target.checked) set('prepared', true)
              }}
            />
          )}
        </div>
        {form.m && <TextField label="Material" value={form.material} onChange={(e) => set('material', e.target.value)} />}
      </fieldset>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <SelectField
          label="Resolve com"
          value={form.resolution}
          options={RESOLUTIONS}
          onChange={(e) => set('resolution', e.target.value as SpellForm['resolution'])}
        />
        {form.resolution === 'save' && (
          <SelectField
            label="Salvaguarda"
            value={form.targetSave}
            options={abilityOptions}
            onChange={(e) => set('targetSave', e.target.value as SpellForm['targetSave'])}
          />
        )}
        <TextField label="Dano ou cura" placeholder="3d6" value={form.effect} onChange={(e) => set('effect', e.target.value)} />
      </div>
      <TextArea label="Descrição" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
    </InlineEditor>
  )
}
