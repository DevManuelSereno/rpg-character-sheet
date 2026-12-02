import { EXCLUSIVE_TYPES, setEquipped } from '../calc/inventory'
import type { Rules } from '../schema/common'
import type { Coin, Item } from '../schema/inventory'
import type { CharacterSheet } from '../schema/sheet'
import { upsert, without } from './records'

export type ItemType = Item['type']

// campos que só existem em um tipo, com o padrão de quando o item passa a ser dele
const TYPE_FIELDS: { [T in ItemType]: Omit<Extract<Item, { type: T }>, keyof Item | 'type'> | Record<string, never> } = {
  weapon: { damage: '', properties: '' },
  armor: { category: 'light', baseAc: 10 },
  shield: { acBonus: 2 },
  gear: {},
  consumable: {},
  tool: {},
}

/** nasce sem nome: só entra na ficha depois que o formulário o exige */
export const newItem = (id: string, type: ItemType, rules: Rules): Item =>
  ({
    id,
    name: '',
    type,
    quantity: 1,
    weightKg: 0,
    value: { amount: 0, coin: 'gp' },
    equipped: false,
    requiresAttunement: false,
    attuned: false,
    description: '',
    meta: { rules, origin: null },
    ...TYPE_FIELDS[type],
  }) as Item

/** sem pedir sintonização, o item não fica sintonizado */
export const normalizeItem = (item: Item): Item => (item.attuned && !item.requiresAttunement ? { ...item, attuned: false } : item)

/**
 * Mantém o que é comum a todos os tipos e troca só o que é do tipo. Quem entra ou sai de armadura e escudo
 * chega desequipado, para nunca haver dois equipados sem passar por `setEquipped`.
 */
export function changeItemType(item: Item, type: ItemType): Item {
  if (item.type === type) return item
  const { id, name, quantity, weightKg, value, equipped, requiresAttunement, attuned, description, meta } = item
  const exclusive = EXCLUSIVE_TYPES.includes(item.type) || EXCLUSIVE_TYPES.includes(type)

  return {
    id, name, quantity, weightKg, value, requiresAttunement, attuned, description, meta,
    equipped: exclusive ? false : equipped,
    type,
    ...TYPE_FIELDS[type],
  } as Item
}

/** salvar um item equipado tira o outro da mesma categoria (armadura, escudo) */
export const saveItem = (sheet: CharacterSheet, item: Item): CharacterSheet => {
  const normalized = normalizeItem(item)
  const items = upsert(sheet.inventory.items, normalized)
  return {
    ...sheet,
    inventory: { ...sheet.inventory, items: normalized.equipped ? setEquipped(items, normalized.id, true) : items },
  }
}

export const removeItem = (sheet: CharacterSheet, id: string): CharacterSheet => ({
  ...sheet,
  inventory: { ...sheet.inventory, items: without(sheet.inventory.items, id) },
})

export const setCoin = (sheet: CharacterSheet, coin: Coin, count: number): CharacterSheet => ({
  ...sheet,
  inventory: { ...sheet.inventory, coins: { ...sheet.inventory.coins, [coin]: count } },
})

export const setItemQuantity = (sheet: CharacterSheet, id: string, quantity: number): CharacterSheet => ({
  ...sheet,
  inventory: {
    ...sheet.inventory,
    items: sheet.inventory.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
  },
})

export const equipItem = (sheet: CharacterSheet, id: string, on: boolean): CharacterSheet => ({
  ...sheet,
  inventory: { ...sheet.inventory, items: setEquipped(sheet.inventory.items, id, on) },
})

export const endAttunement = (sheet: CharacterSheet, id: string): CharacterSheet => ({
  ...sheet,
  inventory: {
    ...sheet.inventory,
    items: sheet.inventory.items.map((item) => (item.id === id ? { ...item, attuned: false } : item)),
  },
})

export const setOtherPossessions = (sheet: CharacterSheet, text: string): CharacterSheet => ({
  ...sheet,
  inventory: { ...sheet.inventory, otherPossessions: text },
})

export const updateCapacity = (
  sheet: CharacterSheet,
  capacity: Pick<CharacterSheet['inventory'], 'capacityOverride' | 'countCoins'>,
): CharacterSheet => ({ ...sheet, inventory: { ...sheet.inventory, ...capacity } })
