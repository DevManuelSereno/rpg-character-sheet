import type { Ability } from '../schema/common'
import type { ClassEntry, Identity } from '../schema/identity'
import type { CharacterSheet } from '../schema/sheet'
import type { SkillId } from '../schema/stats'

type Combat = CharacterSheet['combat']

const withCombat = (sheet: CharacterSheet, combat: Partial<Combat>): CharacterSheet => ({
  ...sheet,
  combat: { ...sheet.combat, ...combat },
})

export const updateAbility = (
  sheet: CharacterSheet,
  ability: Ability,
  entry: CharacterSheet['abilities'][Ability],
): CharacterSheet => ({ ...sheet, abilities: { ...sheet.abilities, [ability]: entry } })

export const updateSkill = (
  sheet: CharacterSheet,
  skill: SkillId,
  entry: CharacterSheet['skills'][SkillId],
): CharacterSheet => ({ ...sheet, skills: { ...sheet.skills, [skill]: entry } })

export const updateModifier = (
  sheet: CharacterSheet,
  which: 'armorClass' | 'initiative',
  modifier: Combat['armorClass'],
): CharacterSheet => withCombat(sheet, { [which]: modifier })

export const updateSpeed = (sheet: CharacterSheet, speed: Combat['speed']): CharacterSheet =>
  withCombat(sheet, { speed })

export const setProficiencyOverride = (sheet: CharacterSheet, override: number | null): CharacterSheet =>
  withCombat(sheet, { proficiencyBonus: { override } })

export const updateSettings = (sheet: CharacterSheet, settings: CharacterSheet['settings']): CharacterSheet => ({
  ...sheet,
  settings,
})

export const saveIdentity = (sheet: CharacterSheet, identity: Identity): CharacterSheet => ({ ...sheet, identity })

export const setHitDice = (
  sheet: CharacterSheet,
  classId: string,
  hitDie: ClassEntry['hitDie'],
  used: number,
): CharacterSheet => ({
  ...sheet,
  identity: {
    ...sheet.identity,
    classes: sheet.identity.classes.map((entry) =>
      entry.id === classId ? { ...entry, hitDie, hitDiceUsed: used } : entry,
    ),
  },
})
