import type { CharacterSheet } from '../schema/sheet'
import type { Spell } from '../schema/spells'
import { modifierOf, proficiencyBonus } from './abilities'
import { derive, type Derived } from './derived'

export type Spellcasting = {
  dc: Derived
  attack: Derived
  prepared: number
  max: number | null
  /** passar do limite só avisa */
  over: boolean
}

/** o que o filtro "Preparadas" mostra: dá para conjurar sem preparar mais nada */
export const isSpellReady = (spell: Spell): boolean => spell.level === 0 || spell.prepared || spell.alwaysPrepared

export function spellcasting(sheet: CharacterSheet, classId: string): Spellcasting | null {
  const casting = sheet.identity.classes.find((entry) => entry.id === classId)?.casting
  if (!casting) return null

  const trained = [
    { key: 'proficiency', value: proficiencyBonus(sheet).value },
    { key: 'ability', value: modifierOf(sheet, casting.ability) },
  ]
  // truques e "sempre preparadas" não contam para o limite
  const prepared = sheet.spellcasting.spells.filter(
    (spell) => spell.classId === classId && spell.level > 0 && spell.prepared && !spell.alwaysPrepared,
  ).length

  return {
    dc: derive([{ key: 'base', value: 8 }, ...trained], casting.dcOverride),
    attack: derive(trained, casting.attackOverride),
    prepared,
    max: casting.maxPrepared,
    over: casting.maxPrepared !== null && prepared > casting.maxPrepared,
  }
}
