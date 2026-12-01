'use client'

import { Plus, Settings2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { CheckField, SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeAttack, saveAttack } from '../../actions/records'
import { attackDc, attackRoll } from '../../calc/combat'
import { formatModifier } from '../../calc/units'
import { attackToForm, parseAttackForm, previewAttack, type AttackForm, type DamageForm } from '../../forms/attack'
import { ABILITY_LABELS, ATTACK_KIND_LABELS, ATTACK_MODE_LABELS, DAMAGE_TYPES } from '../../labels'
import { ABILITIES } from '../../schema/common'
import type { Attack } from '../../schema/combat'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { OverrideDialog } from '../adjust/override-dialog'
import { formatDc } from './attack-row'

const abilityOptions = ABILITIES.map((ability) => [ability, ABILITY_LABELS[ability].name] as const)
const options = <T extends string>(labels: Record<T, string>) => Object.entries(labels) as [T, string][]

type Props = { base: Attack; isNew: boolean; onDone: (focusId: string) => void }

export function AttackEditor({ base, isNew, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  // a unidade de quando o editor abriu: o texto do alcance foi escrito nela
  const [unit] = useState(sheet.settings.distanceUnit)
  const [form, setForm] = useState(() => attackToForm(base, unit))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [adjusting, setAdjusting] = useState(false)
  // o campo da linha de dano recém-criada recebe o foco quando aparecer
  const newLine = useRef<number | null>(null)

  // mexer apaga os avisos: eles valem para o que foi mandado salvar
  const set = <K extends keyof AttackForm>(field: K, value: AttackForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }
  const setLine = (index: number, change: Partial<DamageForm>) =>
    set('damage', form.damage.map((line, at) => (at === index ? { ...line, ...change } : line)))

  const bySave = form.mode === 'save'
  const preview = previewAttack(form, base)
  const total = bySave ? attackDc(sheet, preview) : attackRoll(sheet, preview)
  const calculated = bySave
    ? attackDc(sheet, { ...preview, dcOverride: null })
    : attackRoll(sheet, { ...preview, attackOverride: null })
  const format = bySave ? formatDc : formatModifier

  function submit() {
    const result = parseAttackForm(form, base, unit)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveAttack(current, result.value))) onDone(`edit-attack-${base.id}`)
  }

  return (
    <>
      <InlineEditor
        label={isNew ? 'Novo ataque' : `Editar ${base.name}`}
        isDraft={isNew}
        blocked={editor.slot.blocked ? editor.slot : null}
        errors={errors}
        onChange={editor.change}
        onSubmit={submit}
        onCancel={() => onDone(isNew ? 'add-attacks' : `edit-attack-${base.id}`)}
        remove={
          isNew
            ? undefined
            : {
                name: base.name,
                onConfirm: () => {
                  apply((current) => removeAttack(current, base.id))
                  onDone('add-attacks')
                },
              }
        }
      >
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
          <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
          <SelectField
            label="Tipo"
            value={form.kind}
            options={options(ATTACK_KIND_LABELS)}
            onChange={(e) => set('kind', e.target.value as AttackForm['kind'])}
          />
          <TextField
            label="Alcance"
            placeholder="18 m, 60 ft ou 4 qd"
            value={form.range}
            onChange={(e) => set('range', e.target.value)}
          />
        </div>

        <fieldset className="rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Para acertar</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] items-start gap-3">
            <SelectField
              label="Resolve com"
              value={form.mode}
              options={options(ATTACK_MODE_LABELS)}
              onChange={(e) => set('mode', e.target.value as AttackForm['mode'])}
            />
            <SelectField
              label="Atributo"
              value={form.ability}
              options={abilityOptions}
              onChange={(e) => set('ability', e.target.value as AttackForm['ability'])}
            />
            {bySave ? (
              <SelectField
                label="Salvaguarda"
                value={form.targetSave}
                options={abilityOptions}
                onChange={(e) => set('targetSave', e.target.value as AttackForm['targetSave'])}
              />
            ) : (
              <>
                <CheckField label="Proficiente" checked={form.proficient} onChange={(e) => set('proficient', e.target.checked)} />
                <TextField
                  label="Bônus extra"
                  inputMode="numeric"
                  value={form.bonus}
                  error={errors.bonus}
                  onChange={(e) => set('bonus', e.target.value)}
                />
              </>
            )}
            <div className="flex items-center gap-2 self-end">
              <p className="text-label text-text-muted">
                {total.overridden
                  ? `Meu valor (calc. ${format(total.calculated)})`
                  : bySave ? 'CD calculada' : 'Acerto calculado'}
                <span className={`block text-num-md ${total.overridden ? 'text-override' : 'text-title'}`}>
                  {format(total.value)}
                </span>
              </p>
              <Button variant="ghost" aria-label="Ajuste avançado do valor" onClick={() => setAdjusting(true)}>
                <Settings2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3 rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Dano</legend>
          <datalist id="damage-types">
            {DAMAGE_TYPES.map((type) => (
              <option key={type} value={type} />
            ))}
          </datalist>
          {form.damage.map((line, index) => (
            // a última coluna é do botão de remover, reservada também na primeira linha para alinhar
            <div
              key={index}
              className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1.4fr)_44px] items-start gap-3"
            >
              <TextField
                ref={(node) => {
                  if (node && newLine.current === index) {
                    newLine.current = null
                    node.focus()
                  }
                }}
                label="Dados"
                value={line.dice}
                onChange={(e) => setLine(index, { dice: e.target.value })}
              />
              <CheckField
                label="Soma o atributo"
                checked={line.addAbility}
                onChange={(e) => setLine(index, { addAbility: e.target.checked })}
              />
              <TextField
                label="Bônus no dano"
                inputMode="numeric"
                value={line.bonus}
                error={errors[`damage.${index}.bonus`]}
                onChange={(e) => setLine(index, { bonus: e.target.value })}
              />
              <TextField
                label="Tipo de dano"
                list="damage-types"
                value={line.type}
                onChange={(e) => setLine(index, { type: e.target.value })}
              />
              {index > 0 && (
                <Button
                  variant="ghost"
                  className="self-end justify-self-start"
                  aria-label={`Remover a linha de dano ${index + 1}`}
                  onClick={(event) => {
                    // o botão some junto com a linha: o foco vai para o de acrescentar
                    event.currentTarget.closest('fieldset')?.querySelector<HTMLElement>('[data-add-line]')?.focus()
                    set('damage', form.damage.filter((_, at) => at !== index))
                    editor.change()
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
          <Button
            data-add-line
            className="self-start"
            onClick={() => {
              newLine.current = form.damage.length
              set('damage', [...form.damage, { dice: '', addAbility: false, bonus: '0', type: 'outro' }])
              editor.change()
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Outra linha de dano
          </Button>
        </fieldset>

        <TextField label="Propriedades" value={form.properties} onChange={(e) => set('properties', e.target.value)} />
        <TextArea label="Descrição" value={form.description} onChange={(e) => set('description', e.target.value)} />
      </InlineEditor>

      {/* fora do formulário do editor: o ajuste tem o próprio */}
      {adjusting && (
        <OverrideDialog
          title={`${bySave ? 'CD' : 'Acerto'}${form.name.trim() ? ` de ${form.name}` : ''}`}
          derived={calculated}
          override={bySave ? form.dcOverride : form.attackOverride}
          format={format}
          partNames={{ ability: `Modificador de ${ABILITY_LABELS[form.ability].name}` }}
          onClose={() => setAdjusting(false)}
          onApply={(override) => {
            // cada modo guarda o próprio valor manual
            set(bySave ? 'dcOverride' : 'attackOverride', override)
            editor.change()
            setAdjusting(false)
          }}
        />
      )}
    </>
  )
}
