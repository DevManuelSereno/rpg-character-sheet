import type { Item } from '../schema/inventory'
import type { CharacterSheet } from '../schema/sheet'
import { abilityScore } from './abilities'
import { derive, type Derived } from './derived'

const KG_PER_STRENGTH = 7.5
const COINS_PER_KG = 100
const ATTUNEMENT_LIMIT = 3
/** só um de cada pode estar equipado */
const ONE_AT_A_TIME: Item['type'][] = ['armor', 'shield']

export function totalWeightKg(sheet: CharacterSheet): number {
  const { items, coins, countCoins } = sheet.inventory
  const itemsKg = items.reduce((sum, item) => sum + item.quantity * item.weightKg, 0)
  const coinCount = Object.values(coins).reduce((sum, count) => sum + count, 0)
  const total = itemsKg + (countCoins ? coinCount / COINS_PER_KG : 0)
  return Math.round(total * 100) / 100
}

export function carryingCapacity(sheet: CharacterSheet): Derived {
  const strength = abilityScore(sheet, 'str').value
  return derive([{ key: 'strength', value: strength * KG_PER_STRENGTH }], sheet.inventory.capacityOverride)
}

export type LoadStatus = 'ok' | 'near' | 'over'

/** "perto" de 80% até a capacidade; passar dela só avisa */
export function loadStatus(weight: number, capacity: number): LoadStatus {
  if (weight > capacity) return 'over'
  // ×5 ≥ ×4 evita o erro de arredondamento de "capacidade × 0,8"
  return weight > 0 && weight * 5 >= capacity * 4 ? 'near' : 'ok'
}

export function setEquipped(items: Item[], id: string, on: boolean): Item[] {
  const target = items.find((item) => item.id === id)
  if (!target) return items
  const replaces = on && ONE_AT_A_TIME.includes(target.type)

  return items.map((item) => {
    if (item.id === id) return { ...item, equipped: on }
    if (replaces && item.type === target.type) return { ...item, equipped: false }
    return item
  })
}

/** passar do limite só avisa */
export function attunement(sheet: CharacterSheet): { count: number; max: number; over: boolean } {
  const count = sheet.inventory.items.filter((item) => item.attuned).length
  return { count, max: ATTUNEMENT_LIMIT, over: count > ATTUNEMENT_LIMIT }
}
