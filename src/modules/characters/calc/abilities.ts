import type { Ability } from '../schema/common'
import type { ClassEntry } from '../schema/identity'
import type { CharacterSheet } from '../schema/sheet'
import type { SkillId } from '../schema/stats'
import { derive, type Derived } from './derived'

export type PassiveSkill = keyof CharacterSheet['traits']['passiveOverrides']

export function abilityScore(sheet: CharacterSheet, ability: Ability): Derived {
  const { base, bonus, override } = sheet.abilities[ability]
  return derive([{ key: 'base', value: base }, { key: 'bonus', value: bonus }], override)
}

export const abilityModifier = (score: number): number => Math.floor((score - 10) / 2)

export const modifierOf = (sheet: CharacterSheet, ability: Ability): number =>
  abilityModifier(abilityScore(sheet, ability).value)

export const totalLevel = (sheet: CharacterSheet): number =>
  sheet.identity.classes.reduce((sum, entry) => sum + entry.level, 0)

export function proficiencyBonus(sheet: CharacterSheet): Derived {
  // sem classe conta como nível 1; acima de 20 o bônus não cresce
  const level = Math.min(20, Math.max(1, totalLevel(sheet)))
  return derive([{ key: 'level', value: 2 + Math.floor((level - 1) / 4) }], sheet.combat.proficiencyBonus.override)
}

/** modificador do atributo, mais a proficiência (0, 1 ou 2 vezes) */
function trained(sheet: CharacterSheet, ability: Ability, level: 0 | 1 | 2) {
  return [
    { key: 'ability', value: modifierOf(sheet, ability) },
    { key: 'proficiency', value: proficiencyBonus(sheet).value * level },
  ]
}

export function savingThrow(sheet: CharacterSheet, ability: Ability): Derived {
  const { proficient, bonus, override } = sheet.abilities[ability].save
  return derive([...trained(sheet, ability, proficient ? 1 : 0), { key: 'bonus', value: bonus }], override)
}

export function skillBonus(sheet: CharacterSheet, skill: SkillId): Derived {
  const { ability, level, bonus, override } = sheet.skills[skill]
  return derive([...trained(sheet, ability, level), { key: 'bonus', value: bonus }], override)
}

export function passiveScore(sheet: CharacterSheet, skill: PassiveSkill): Derived {
  return derive(
    [{ key: 'passiveBase', value: 10 }, { key: 'skill', value: skillBonus(sheet, skill).value }],
    sheet.traits.passiveOverrides[skill],
  )
}

export function initiative(sheet: CharacterSheet): Derived {
  const { bonus, override } = sheet.combat.initiative
  return derive([{ key: 'ability', value: modifierOf(sheet, 'dex') }, { key: 'bonus', value: bonus }], override)
}

export function toolBonus(sheet: CharacterSheet, toolId: string): Derived | null {
  const tool = sheet.traits.tools.find((candidate) => candidate.id === toolId)
  if (!tool) return null
  return derive([...trained(sheet, tool.ability, tool.level), { key: 'bonus', value: tool.bonus }], tool.override)
}

export const hitDiceTotal = (entry: ClassEntry): Derived =>
  derive([{ key: 'level', value: entry.level }], entry.hitDiceTotal)
