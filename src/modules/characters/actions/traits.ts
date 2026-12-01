import type { PassiveSkill } from '../calc/abilities'
import type { CharacterSheet } from '../schema/sheet'
import type { SkillId } from '../schema/stats'
import type { Condition } from '../schema/story'
import { upsert, without } from './records'

type Traits = CharacterSheet['traits']
export type Sense = Traits['senses'][number]
export type Tool = Traits['tools'][number]
export type DefenseList = Exclude<keyof Traits['defenses'], 'details'>
export type ProficiencyList = keyof Traits['proficiencies']
export type TagList = DefenseList | ProficiencyList

const withTraits = (sheet: CharacterSheet, traits: Partial<Traits>): CharacterSheet => ({
  ...sheet,
  traits: { ...sheet.traits, ...traits },
})

export function cycleSkillProficiency(sheet: CharacterSheet, skill: SkillId): CharacterSheet {
  const entry = sheet.skills[skill]
  const level = ((entry.level + 1) % 3) as 0 | 1 | 2
  return { ...sheet, skills: { ...sheet.skills, [skill]: { ...entry, level } } }
}

const isProficiency = (sheet: CharacterSheet, list: TagList): list is ProficiencyList =>
  list in sheet.traits.proficiencies

export const tagsOf = (sheet: CharacterSheet, list: TagList): string[] =>
  isProficiency(sheet, list) ? sheet.traits.proficiencies[list] : sheet.traits.defenses[list]

function withTags(sheet: CharacterSheet, list: TagList, tags: string[]): CharacterSheet {
  if (isProficiency(sheet, list)) {
    return withTraits(sheet, { proficiencies: { ...sheet.traits.proficiencies, [list]: tags } })
  }
  return withTraits(sheet, { defenses: { ...sheet.traits.defenses, [list]: tags } })
}

const same = (a: string, b: string) => a.toLocaleLowerCase('pt-BR') === b.toLocaleLowerCase('pt-BR')

export function addTag(sheet: CharacterSheet, list: TagList, text: string): CharacterSheet {
  const tag = text.trim()
  const tags = tagsOf(sheet, list)
  if (!tag || tags.some((existing) => same(existing.trim(), tag))) return sheet
  return withTags(sheet, list, [...tags, tag])
}

export const removeTag = (sheet: CharacterSheet, list: TagList, index: number): CharacterSheet =>
  withTags(
    sheet,
    list,
    tagsOf(sheet, list).filter((_, at) => at !== index),
  )

export const setDefenseDetails = (sheet: CharacterSheet, details: string): CharacterSheet =>
  withTraits(sheet, { defenses: { ...sheet.traits.defenses, details } })

export const setConditions = (sheet: CharacterSheet, conditions: Condition[]): CharacterSheet =>
  withTraits(sheet, { conditions: [...new Set(conditions)] })

/** de 0 a 6; o que não for número conta como zero */
export const setExhaustion = (sheet: CharacterSheet, level: number): CharacterSheet =>
  withTraits(sheet, { exhaustion: Number.isFinite(level) ? Math.min(6, Math.max(0, Math.floor(level))) : 0 })

export const setPassiveOverride = (sheet: CharacterSheet, skill: PassiveSkill, value: number | null): CharacterSheet =>
  withTraits(sheet, { passiveOverrides: { ...sheet.traits.passiveOverrides, [skill]: value } })

export const saveSense = (sheet: CharacterSheet, sense: Sense): CharacterSheet =>
  withTraits(sheet, { senses: upsert(sheet.traits.senses, sense) })

export const removeSense = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withTraits(sheet, { senses: without(sheet.traits.senses, id) })

export const newTool = (id: string): Tool => ({ id, name: '', ability: 'dex', level: 1, bonus: 0, override: null })

export const saveTool = (sheet: CharacterSheet, tool: Tool): CharacterSheet =>
  withTraits(sheet, { tools: upsert(sheet.traits.tools, tool) })

export const removeTool = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withTraits(sheet, { tools: without(sheet.traits.tools, id) })
