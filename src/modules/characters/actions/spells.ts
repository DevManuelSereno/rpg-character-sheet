import type { Rules } from '../schema/common'
import type { ClassEntry } from '../schema/identity'
import type { CharacterSheet } from '../schema/sheet'
import { SLOT_LEVELS, type Spell } from '../schema/spells'
import { upsert, without } from './records'

type Pact = NonNullable<CharacterSheet['spellcasting']['pact']>

/** nasce sem nome: só entra na ficha depois que o formulário o exige */
export const newSpell = (id: string, rules: Rules, classId: string | null): Spell => ({
  id,
  name: '',
  level: 1,
  school: '',
  classId,
  castingTime: '',
  range: null,
  target: '',
  duration: '',
  components: { v: false, s: false, m: false, material: '' },
  concentration: false,
  ritual: false,
  prepared: false,
  alwaysPrepared: false,
  resolution: 'none',
  targetSave: 'wis',
  effect: '',
  description: '',
  meta: { rules, origin: null },
})

/** truque não se prepara; "sempre preparada" já é preparada */
export function normalizeSpell(spell: Spell): Spell {
  if (spell.level === 0) return spell.prepared || spell.alwaysPrepared ? { ...spell, prepared: false, alwaysPrepared: false } : spell
  return spell.alwaysPrepared && !spell.prepared ? { ...spell, prepared: true } : spell
}

const withSpellcasting = (sheet: CharacterSheet, change: Partial<CharacterSheet['spellcasting']>): CharacterSheet => ({
  ...sheet,
  spellcasting: { ...sheet.spellcasting, ...change },
})

export const saveSpell = (sheet: CharacterSheet, spell: Spell): CharacterSheet =>
  withSpellcasting(sheet, { spells: upsert(sheet.spellcasting.spells, normalizeSpell(spell)) })

export const removeSpell = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withSpellcasting(sheet, { spells: without(sheet.spellcasting.spells, id) })

/** truque e "sempre preparada" não mudam: o marcador deles não se mexe */
export const setPrepared = (sheet: CharacterSheet, id: string, on: boolean): CharacterSheet =>
  withSpellcasting(sheet, {
    spells: sheet.spellcasting.spells.map((spell) =>
      spell.id === id && spell.level > 0 && !spell.alwaysPrepared ? { ...spell, prepared: on } : spell,
    ),
  })

/** o gasto nunca passa do total */
export function setSlotTotal(sheet: CharacterSheet, level: number, total: number): CharacterSheet {
  const key = SLOT_LEVELS.find((candidate) => candidate === String(level))
  if (!key) return sheet
  const used = Math.min(sheet.spellcasting.slots[key].used, total)
  return withSpellcasting(sheet, { slots: { ...sheet.spellcasting.slots, [key]: { total, used } } })
}

export const setPact = (sheet: CharacterSheet, pact: Pact | null): CharacterSheet =>
  withSpellcasting(sheet, { pact: pact && { ...pact, used: Math.min(pact.used, pact.total) } })

export function updateCasting(sheet: CharacterSheet, classId: string, casting: NonNullable<ClassEntry['casting']>): CharacterSheet {
  if (!sheet.identity.classes.some((entry) => entry.id === classId && entry.casting)) return sheet
  return {
    ...sheet,
    identity: {
      ...sheet.identity,
      classes: sheet.identity.classes.map((entry) => (entry.id === classId ? { ...entry, casting } : entry)),
    },
  }
}

export const setNotes = (sheet: CharacterSheet, notes: string): CharacterSheet => withSpellcasting(sheet, { notes })
