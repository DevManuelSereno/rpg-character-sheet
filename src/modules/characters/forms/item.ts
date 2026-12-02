import { changeItemType } from '../actions/inventory'
import { formatWeight, parseWeight } from '../calc/units'
import type { Rules } from '../schema/common'
import type { Coin, Item } from '../schema/inventory'
import type { WeightUnit } from '../schema/sheet'
import { parseAmount, parseInteger } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

// até duas casas, como o peso: "1.000" não casa, para não virar 1 sem aviso
const VALUE = /^\d+(?:[.,]\d{1,2})?$/

/** o valor de uma unidade do item, na moeda escolhida; vazio é zero e o que não é número é null */
export function readItemValue(text: string): number | null {
  const trimmed = text.trim()
  if (trimmed === '') return 0
  return VALUE.test(trimmed) ? Number(trimmed.replace(',', '.')) : null
}

/** o peso de uma unidade, em kg; vazio é zero e o que não é peso é null */
export function readItemWeight(text: string, unit: WeightUnit): number | null {
  return text.trim() === '' ? 0 : parseWeight(text, unit)
}

export type ItemForm = {
  name: string
  type: Item['type']
  quantity: string
  weight: string
  value: string
  coin: Coin
  rules: Rules
  damage: string
  properties: string
  category: 'light' | 'medium' | 'heavy'
  baseAc: string
  acBonus: string
  equipped: boolean
  requiresAttunement: boolean
  attuned: boolean
  description: string
}

export const EQUIPPABLE: Item['type'][] = ['weapon', 'armor', 'shield']

const valueText = (amount: number) => String(amount).replace('.', ',')

export function itemToForm(item: Item, unit: WeightUnit): ItemForm {
  return {
    name: item.name,
    type: item.type,
    quantity: String(item.quantity),
    weight: formatWeight(item.weightKg, unit),
    value: valueText(item.value.amount),
    coin: item.value.coin,
    rules: item.meta.rules,
    damage: item.type === 'weapon' ? item.damage : '',
    properties: item.type === 'weapon' ? item.properties : '',
    category: item.type === 'armor' ? item.category : 'light',
    baseAc: item.type === 'armor' ? String(item.baseAc) : '10',
    acBonus: item.type === 'shield' ? String(item.acBonus) : '2',
    equipped: item.equipped,
    requiresAttunement: item.requiresAttunement,
    attuned: item.attuned,
    description: item.description,
  }
}

/** o item como o formulário o escreveu; `base` é o item de quando o editor abriu */
export function parseItemForm(form: ItemForm, base: Item, unit: WeightUnit): Parsed<Item> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  const quantity = parseAmount(form.quantity)
  if (quantity === null) errors.quantity = 'Use um número inteiro, como 2.'

  // só relê peso e valor se o texto mudou: a exibição arredonda, e reler trocaria 0,333 kg por 0,33
  const before = itemToForm(base, unit)
  const weightKg = form.weight === before.weight ? base.weightKg : readItemWeight(form.weight, unit)
  if (weightKg === null) errors.weight = 'Use um peso como 2,5 kg ou 5 lb.'
  const amount = form.value === before.value ? base.value.amount : readItemValue(form.value)
  if (amount === null) errors.value = 'Use um número, como 25.'

  const baseAc = parseAmount(form.baseAc)
  if (form.type === 'armor' && baseAc === null) errors.baseAc = 'Use um número inteiro, como 11.'
  const acBonus = parseInteger(form.acBonus)
  if (form.type === 'shield' && acBonus === null) errors.acBonus = 'Use um número inteiro, como 2.'

  return parsed(errors, () => {
    const typed = changeItemType(base, form.type)
    const common = {
      name: form.name,
      quantity: quantity!,
      weightKg: weightKg!,
      value: { amount: amount!, coin: form.coin },
      equipped: EQUIPPABLE.includes(form.type) && form.equipped,
      requiresAttunement: form.requiresAttunement,
      attuned: form.requiresAttunement && form.attuned,
      description: form.description,
      meta: { ...typed.meta, rules: form.rules },
    }
    if (typed.type === 'weapon') return { ...typed, ...common, damage: form.damage, properties: form.properties }
    if (typed.type === 'armor') return { ...typed, ...common, category: form.category, baseAc: baseAc! }
    if (typed.type === 'shield') return { ...typed, ...common, acBonus: acBonus! }
    return { ...typed, ...common }
  })
}

export type CapacityForm = { custom: boolean; text: string; countCoins: boolean }

export const capacityToForm = (capacity: number | null, calculated: number, countCoins: boolean, unit: WeightUnit): CapacityForm => ({
  custom: capacity !== null,
  text: formatWeight(capacity ?? calculated, unit),
  countCoins,
})

/** a capacidade própria em kg, maior que zero; sem ela, null (a da Força). `current` é a salva: o texto sem mudança não a relê */
export function readCapacity(
  form: CapacityForm,
  unit: WeightUnit,
  current: number | null,
): { capacityOverride: number | null } | { error: string } {
  if (!form.custom) return { capacityOverride: null }
  // a exibição arredonda: reler o texto trocaria 65,165 kg por 65,17 kg
  if (current !== null && form.text === formatWeight(current, unit)) return { capacityOverride: current }
  const kg = parseWeight(form.text, unit)
  return kg !== null && kg > 0 ? { capacityOverride: kg } : { error: 'Use um peso maior que zero, como 60 kg.' }
}
