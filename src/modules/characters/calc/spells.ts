import type { CharacterSheet } from '../schema/sheet'
import { SLOT_LEVELS, type Spell } from '../schema/spells'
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

export type SpellFilter = 'all' | 'prepared' | 'concentration' | 'ritual'

export function matchesSpellFilter(spell: Spell, filter: SpellFilter): boolean {
  if (filter === 'prepared') return isSpellReady(spell)
  return filter === 'all' || spell[filter]
}

/** os círculos da lista: um aparece se tiver magia ou espaço */
export function visibleLevels(sheet: CharacterSheet): number[] {
  const { spells, slots } = sheet.spellcasting
  return Array.from({ length: 10 }, (_, level) => level).filter(
    (level) => spells.some((spell) => spell.level === level) || (level > 0 && slots[SLOT_LEVELS[level - 1]!].total > 0),
  )
}
