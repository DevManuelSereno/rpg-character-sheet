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

  return sheet
}
