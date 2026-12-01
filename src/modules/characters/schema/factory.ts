import { ABILITIES, type Ability, type Rules } from './common'
import { newId as randomId } from './new-id'
import { CharacterSheetSchema, SCHEMA_VERSION, type CharacterSheet } from './sheet'
import { SLOT_LEVELS } from './spells'
import { SKILL_DEFAULT_ABILITY, SKILL_IDS } from './stats'
import { ABOUT_FIELDS } from './story'

export type NewCharacter = {
  name: string
  className?: string
  level?: number
  rules?: Rules
  species?: string
  background?: string
  abilities?: Partial<Record<Ability, number>>
}

const DEFAULT_NOTE_CATEGORIES = ['Geral', 'Missões', 'Aliados', 'Inimigos', 'Organizações']

/** monta um registro com a mesma chave para cada item da lista */
function byKey<K extends string, V>(keys: readonly K[], value: (key: K) => V): Record<K, V> {
  return Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>
}

const modifier = () => ({ bonus: 0, override: null, notes: '' })

/** lança se a entrada não formar uma ficha válida: o formulário valida os campos antes */
export function createEmptySheet(input: NewCharacter, newId: () => string = randomId): CharacterSheet {
  const rules = input.rules ?? '2024'

  return CharacterSheetSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    identity: {
      name: input.name,
      pronouns: '',
      playerName: '',
      alignment: '',
      background: input.background ?? '',
      species: input.species ?? '',
      subspecies: '',
      speciesRules: rules,
      xp: null,
      xpNext: null,
      inspiration: false,
      classes: [
        {
          id: newId(),
          name: input.className ?? '',
          subclass: '',
          level: input.level ?? 1,
          rules,
          hitDie: 8,
          hitDiceTotal: null,
          hitDiceUsed: 0,
          casting: null,
        },
      ],
    },
    abilities: byKey(ABILITIES, (ability) => ({
      base: input.abilities?.[ability] ?? 10,
      bonus: 0,
      override: null,
      notes: '',
      save: { proficient: false, bonus: 0, override: null },
    })),
    skills: byKey(SKILL_IDS, (skill) => ({ ...modifier(), ability: SKILL_DEFAULT_ABILITY[skill], level: 0 as const })),
    combat: {
      hp: { max: 0, current: 0, temp: 0 },
      deathSaves: { successes: 0, failures: 0 },
      armorClass: modifier(),
      initiative: modifier(),
      proficiencyBonus: { override: null },
      speed: { walk: 9, bonus: 0, fly: 0, swim: 0, climb: 0, notes: '' },
    },
    attacks: [],
    features: [],
    resources: [],
    mastery: { items: [], max: null },
    spellcasting: { slots: byKey(SLOT_LEVELS, () => ({ total: 0, used: 0 })), pact: null, spells: [], notes: '' },
    inventory: {
      coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
      items: [],
      capacityOverride: null,
      countCoins: true,
      otherPossessions: '',
    },
    story: {
      noteCategories: DEFAULT_NOTE_CATEGORIES.map((name) => ({ id: newId(), name })),
      notes: [],
      about: byKey(ABOUT_FIELDS, () => ''),
    },
    traits: {
      defenses: { resistances: [], vulnerabilities: [], immunities: [], conditionImmunities: [], details: '' },
      conditions: [],
      exhaustion: 0,
      passiveOverrides: { insight: null, investigation: null, perception: null },
      senses: [],
      tools: [],
      proficiencies: { weapons: [], armor: [], languages: [], other: [] },
    },
    settings: { distanceUnit: 'm', weightUnit: 'kg', defaultRules: rules, showStandardActions: true },
  } satisfies CharacterSheet)
}
