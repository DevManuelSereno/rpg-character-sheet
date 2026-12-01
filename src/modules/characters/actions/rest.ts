import { hitDiceTotal } from '../calc/abilities'
import type { Resource } from '../schema/combat'
import type { ClassEntry } from '../schema/identity'
import type { CharacterSheet } from '../schema/sheet'
import { SLOT_LEVELS } from '../schema/spells'

type Delta = 1 | -1

/** 1 gasta, -1 recupera; um gasto acima do total é aparado antes */
const spend = (used: number, total: number, delta: Delta) =>
  Math.min(total, Math.max(0, Math.min(used, total) + delta))

const recover = (resources: Resource[], kinds: Resource['recover'][]) =>
  resources.map((resource) => (kinds.includes(resource.recover) ? { ...resource, used: 0 } : resource))

const restedPact = (pact: CharacterSheet['spellcasting']['pact']) => pact && { ...pact, used: 0 }

/**
 * Dados de vida no descanso longo. Em 2014 (SRD 5.1) volta até metade do total de dados, no mínimo 1,
 * distribuída na ordem das classes; em 2024 (SRD 5.2.1) e nas regras próprias, voltam todos.
 */
function restedClasses(classes: ClassEntry[]): ClassEntry[] {
  const total2014 = classes
    .filter((entry) => entry.rules === '2014')
    .reduce((sum, entry) => sum + hitDiceTotal(entry).value, 0)
  let budget = Math.max(1, Math.floor(total2014 / 2))

  return classes.map((entry) => {
    if (entry.rules !== '2014') return { ...entry, hitDiceUsed: 0 }
    const spent = Math.min(entry.hitDiceUsed, hitDiceTotal(entry).value)
    const regained = Math.min(spent, budget)
    budget -= regained
    return { ...entry, hitDiceUsed: spent - regained }
  })
}

export function shortRest(sheet: CharacterSheet): CharacterSheet {
  return {
    ...sheet,
    resources: recover(sheet.resources, ['short']),
    spellcasting: { ...sheet.spellcasting, pact: restedPact(sheet.spellcasting.pact) },
  }
}

export function longRest(sheet: CharacterSheet): CharacterSheet {
  const { hp } = sheet.combat
  const slots = { ...sheet.spellcasting.slots }
  for (const level of SLOT_LEVELS) slots[level] = { ...slots[level], used: 0 }

  return {
    ...sheet,
    identity: { ...sheet.identity, classes: restedClasses(sheet.identity.classes) },
    combat: {
      ...sheet.combat,
      // sem PV máximo definido, o atual digitado fica
      hp: { ...hp, current: hp.max > 0 ? hp.max : hp.current, temp: 0 },
      deathSaves: { successes: 0, failures: 0 },
    },
    // um nível por descanso, nos dois SRDs
    traits: { ...sheet.traits, exhaustion: Math.max(0, sheet.traits.exhaustion - 1) },
    resources: recover(sheet.resources, ['short', 'long']),
    spellcasting: { ...sheet.spellcasting, slots, pact: restedPact(sheet.spellcasting.pact) },
  }
}

export function spendUse(sheet: CharacterSheet, resourceId: string, delta: Delta): CharacterSheet {
  return {
    ...sheet,
    resources: sheet.resources.map((resource) =>
      resource.id === resourceId ? { ...resource, used: spend(resource.used, resource.total, delta) } : resource,
    ),
  }
}

export function spendSlot(sheet: CharacterSheet, level: number | 'pact', delta: Delta): CharacterSheet {
  const { spellcasting } = sheet
  if (level === 'pact') {
    const { pact } = spellcasting
    if (!pact) return sheet
    return { ...sheet, spellcasting: { ...spellcasting, pact: { ...pact, used: spend(pact.used, pact.total, delta) } } }
  }

  const key = SLOT_LEVELS.find((candidate) => candidate === String(level))
  if (!key) return sheet
  const pool = spellcasting.slots[key]
  return {
    ...sheet,
    spellcasting: {
      ...spellcasting,
      slots: { ...spellcasting.slots, [key]: { ...pool, used: spend(pool.used, pool.total, delta) } },
    },
  }
}
