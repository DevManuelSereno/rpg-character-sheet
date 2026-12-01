import type { Attack } from '../schema/combat'
import type { Ability } from '../schema/common'
import { createEmptySheet } from '../schema/factory'
import type { CharacterSheet } from '../schema/sheet'

/** o personagem de referência dos testes; cada chamada devolve uma cópia nova */
export function zumber(): CharacterSheet {
  let n = 0
  const sheet = createEmptySheet(
    { name: 'Zumber', className: 'Mago', level: 3, abilities: { str: 8, dex: 15, con: 18, int: 18, wis: 17, cha: 17 } },
    () => `zumber-${++n}`,
  )

  Object.assign(sheet.identity.classes[0]!, {
    subclass: 'Necromancia',
    hitDie: 6,
    casting: { ability: 'int', dcOverride: null, attackOverride: null, maxPrepared: null },
  })
  for (const skill of ['arcana', 'insight', 'investigation'] as const) sheet.skills[skill].level = 1
  sheet.combat.hp = { max: 24, current: 24, temp: 0 }
  // o inventário da ficha de referência está vazio
  sheet.attacks = [
    attack('zumber-adaga', 'Adaga', 'melee', 'dex', 1.5, '1d4', 'perfurante'),
    attack('zumber-toque', 'Toque Arrepiante', 'spell', 'int', 36, '1d8', 'necrótico'),
  ]

  return sheet
}

function attack(id: string, name: string, kind: Attack['kind'], ability: Ability, meters: number, dice: string, type: string): Attack {
  return {
    id, name, kind, ability,
    range: { type: 'distance', meters, longMeters: null },
    mode: 'attack', proficient: true, bonus: 0, targetSave: 'dex', attackOverride: null, dcOverride: null,
    damage: [{ dice, addAbility: true, bonus: 0, type }],
    properties: '', description: '', meta: { rules: '2024', origin: null },
  }
}
