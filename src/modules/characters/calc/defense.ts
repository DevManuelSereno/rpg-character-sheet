import type { Item } from '../schema/inventory'
import type { CharacterSheet } from '../schema/sheet'
import type { HitPoints } from '../schema/stats'
import { modifierOf } from './abilities'
import { derive, type Derived, type Part } from './derived'

type Armor = Extract<Item, { type: 'armor' }>
type Shield = Extract<Item, { type: 'shield' }>

/** o que a armadura deixa somar da Destreza */
function dexterityParts(armor: Armor, dexterity: number): Part[] {
  if (armor.category === 'heavy') return []
  const value = armor.category === 'medium' ? Math.min(dexterity, 2) : dexterity
  return [{ key: 'ability', value }]
}

export function armorClass(sheet: CharacterSheet): Derived {
  const equipped = sheet.inventory.items.filter((item) => item.equipped)
  const armor = equipped.find((item): item is Armor => item.type === 'armor')
  const shield = equipped.find((item): item is Shield => item.type === 'shield')
  const dexterity = modifierOf(sheet, 'dex')
  const { bonus, override } = sheet.combat.armorClass

  const body: Part[] = armor
    ? [{ key: 'armor', value: armor.baseAc }, ...dexterityParts(armor, dexterity)]
    : [{ key: 'base', value: 10 }, { key: 'ability', value: dexterity }]

  return derive(
    [...body, ...(shield ? [{ key: 'shield', value: shield.acBonus }] : []), { key: 'bonus', value: bonus }],
    override,
  )
}

/** em metros */
export const walkSpeed = (sheet: CharacterSheet): number =>
  Math.max(0, sheet.combat.speed.walk + sheet.combat.speed.bonus)

/** frações da barra: atual e, na ponta, os temporários; juntos podem encolher a escala */
export function hitPointBar({ current, max, temp }: HitPoints): { current: number; temp: number } {
  if (max === 0) return { current: 0, temp: 0 }
  const scale = Math.max(max, current + temp)
  return { current: current / scale, temp: temp / scale }
}

export type HitPointStatus = 'unset' | 'healthy' | 'wounded' | 'critical' | 'down'

export function hitPointStatus({ current, max }: HitPoints): HitPointStatus {
  if (max === 0) return 'unset'
  if (current === 0) return 'down'
  const fraction = current / max
  if (fraction > 0.5) return 'healthy'
  return fraction >= 0.25 ? 'wounded' : 'critical'
}
