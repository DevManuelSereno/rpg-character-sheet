'use client'

import { useState } from 'react'
import { CheckField, SelectField, TextArea, TextField } from '../../../../components/ui/field'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { removeItem, saveItem } from '../../actions/inventory'
import { EQUIPPABLE, itemToForm, parseItemForm, type ItemForm } from '../../forms/item'
import { ARMOR_CATEGORY_LABELS, COIN_LABELS, ITEM_TYPE_LABELS, RULES_LABELS } from '../../labels'
import type { Item } from '../../schema/inventory'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

const options = <T extends string>(labels: Record<T, string>) => Object.entries(labels) as [T, string][]
const COIN_OPTIONS = (Object.entries(COIN_LABELS) as [string, { name: string; short: string }][]).map(
  ([coin, { name, short }]) => [coin, `${short} (${name})`] as const,
)

type Props = { base: Item; isNew: boolean; onDone: (focusId: string) => void }

export function ItemEditor({ base, isNew, onDone }: Props) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  // a unidade de quando o editor abriu: o texto do peso foi escrito nela
  const [unit] = useState(sheet.settings.weightUnit)
  const [form, setForm] = useState(() => itemToForm(base, unit))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const pencil = `edit-item-${base.id}`

  // mexer apaga os avisos: eles valem para o que foi mandado salvar
  const set = <K extends keyof ItemForm>(field: K, value: ItemForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
  }

  function submit() {
    const result = parseItemForm(form, base, unit)
    if (!result.ok) return setErrors(result.errors)
    if (apply((current) => saveItem(current, result.value))) onDone(pencil)
  }

  return (
    <InlineEditor
      label={isNew ? 'Novo item' : `Editar ${base.name}`}
      isDraft={isNew}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={errors}
      onChange={editor.change}
      onSubmit={submit}
      onCancel={() => onDone(isNew ? 'add-items' : pencil)}
      remove={
        isNew
          ? undefined
          : {
              name: base.name,
              onConfirm: () => {
                apply((current) => removeItem(current, base.id))
                onDone('add-items')
              },
            }
      }
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-start gap-3">
        <TextField label="Nome" value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <SelectField
          label="Tipo"
          value={form.type}
          options={options(ITEM_TYPE_LABELS)}
          onChange={(e) => set('type', e.target.value as ItemForm['type'])}
        />
        <TextField
          label="Quantidade"
          inputMode="numeric"
          value={form.quantity}
          error={errors.quantity}
          onChange={(e) => set('quantity', e.target.value)}
        />
        <TextField
          label="Peso por unidade"
          placeholder="2,5 kg ou 5 lb"
          value={form.weight}
          error={errors.weight}
          onChange={(e) => set('weight', e.target.value)}
        />
        <TextField
          label="Valor por unidade"
          inputMode="decimal"
          value={form.value}
          error={errors.value}
          onChange={(e) => set('value', e.target.value)}
        />
        <SelectField
          label="Moeda"
          value={form.coin}
          options={COIN_OPTIONS}
          onChange={(e) => set('coin', e.target.value as ItemForm['coin'])}
        />
        <SelectField
          label="Regras"
          value={form.rules}
          options={options(RULES_LABELS)}
          onChange={(e) => set('rules', e.target.value as ItemForm['rules'])}
        />
      </div>

      {form.type === 'weapon' && (
        <fieldset className="rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Arma</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
            <TextField label="Dano" placeholder="1d8 perfurante" value={form.damage} onChange={(e) => set('damage', e.target.value)} />
            <TextField label="Propriedades" value={form.properties} onChange={(e) => set('properties', e.target.value)} />
          </div>
          <p className="mt-2 text-label text-text-muted">Para atacar com ela, cadastre o ataque na aba Combate.</p>
        </fieldset>
      )}
      {form.type === 'armor' && (
        <fieldset className="rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Armadura</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
            <SelectField
              label="Categoria"
              value={form.category}
              options={options(ARMOR_CATEGORY_LABELS)}
              onChange={(e) => set('category', e.target.value as ItemForm['category'])}
            />
            <TextField
              label="CA base"
              inputMode="numeric"
              value={form.baseAc}
              error={errors.baseAc}
              onChange={(e) => set('baseAc', e.target.value)}
            />
          </div>
        </fieldset>
      )}
      {form.type === 'shield' && (
        <fieldset className="rounded-sm border border-border p-3">
          <legend className="px-1 text-label font-semibold">Escudo</legend>
          <TextField
            label="Bônus de CA"
            inputMode="numeric"
            value={form.acBonus}
            error={errors.acBonus}
            onChange={(e) => set('acBonus', e.target.value)}
          />
        </fieldset>
      )}

      <div className="flex flex-wrap gap-x-6">
        {EQUIPPABLE.includes(form.type) && (
          <CheckField label="Equipado" checked={form.equipped} onChange={(e) => set('equipped', e.target.checked)} />
        )}
        <CheckField
          label="Requer sintonização"
          checked={form.requiresAttunement}
          onChange={(e) => set('requiresAttunement', e.target.checked)}
        />
        {form.requiresAttunement && (
          <CheckField label="Sintonizado" checked={form.attuned} onChange={(e) => set('attuned', e.target.checked)} />
        )}
      </div>
      <TextArea label="Descrição" value={form.description} onChange={(e) => set('description', e.target.value)} />
    </InlineEditor>
  )
}
