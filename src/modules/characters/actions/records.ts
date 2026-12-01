import type { Attack, Feature, Resource } from '../schema/combat'
import type { Rules } from '../schema/common'
import type { CharacterSheet } from '../schema/sheet'

type Mastery = CharacterSheet['mastery']['items'][number]

// Os registros novos nascem sem nome: só entram na ficha depois que o formulário o exige.

export const newAttack = (id: string, rules: Rules): Attack => ({
  id,
  name: '',
  kind: 'melee',
  range: null,
  mode: 'attack',
  ability: 'dex',
  proficient: true,
  bonus: 0,
  targetSave: 'wis',
  attackOverride: null,
  dcOverride: null,
  damage: [{ dice: '', addAbility: true, bonus: 0, type: 'perfurante' }],
  properties: '',
  description: '',
  meta: { rules, origin: null },
})

export const newFeature = (id: string, cost: Feature['cost'], rules: Rules): Feature => ({
  id,
  name: '',
  source: 'other',
  sourceDetail: '',
  cost,
  resourceId: null,
  description: '',
  meta: { rules, origin: null },
})

export const newResource = (id: string): Resource => ({ id, name: '', total: 1, used: 0, recover: 'long' })

export const newMastery = (id: string): Mastery => ({ id, weapon: '', property: '' })

/** troca o registro de mesmo id no lugar; se não houver, entra no fim */
export function upsert<T extends { id: string }>(list: T[], record: T): T[] {
  return list.some((item) => item.id === record.id)
    ? list.map((item) => (item.id === record.id ? record : item))
    : [...list, record]
}

export const without = <T extends { id: string }>(list: T[], id: string): T[] => list.filter((item) => item.id !== id)

export const saveAttack = (sheet: CharacterSheet, attack: Attack): CharacterSheet => ({
  ...sheet,
  attacks: upsert(sheet.attacks, attack),
})

export const removeAttack = (sheet: CharacterSheet, id: string): CharacterSheet => ({
  ...sheet,
  attacks: without(sheet.attacks, id),
})

export const saveFeature = (sheet: CharacterSheet, feature: Feature): CharacterSheet => ({
  ...sheet,
  features: upsert(sheet.features, feature),
})

export const removeFeature = (sheet: CharacterSheet, id: string): CharacterSheet => ({
  ...sheet,
  features: without(sheet.features, id),
})

export const saveResource = (sheet: CharacterSheet, resource: Resource): CharacterSheet => ({
  ...sheet,
  resources: upsert(sheet.resources, resource),
})

export const resourceUsers = (sheet: CharacterSheet, resourceId: string): Feature[] =>
  sheet.features.filter((feature) => feature.resourceId === resourceId)

export const removeResource = (sheet: CharacterSheet, id: string): CharacterSheet => ({
  ...sheet,
  resources: without(sheet.resources, id),
  features: sheet.features.map((feature) => (feature.resourceId === id ? { ...feature, resourceId: null } : feature)),
})

const withMastery = (sheet: CharacterSheet, mastery: Partial<CharacterSheet['mastery']>): CharacterSheet => ({
  ...sheet,
  mastery: { ...sheet.mastery, ...mastery },
})

export const saveMastery = (sheet: CharacterSheet, item: Mastery): CharacterSheet =>
  withMastery(sheet, { items: upsert(sheet.mastery.items, item) })

export const removeMastery = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withMastery(sheet, { items: without(sheet.mastery.items, id) })

export const setMasteryMax = (sheet: CharacterSheet, max: number | null): CharacterSheet =>
  withMastery(sheet, { max })
