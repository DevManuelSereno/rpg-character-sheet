import { z } from 'zod'
import { AbilitySchema, CountSchema, MeasureSchema, OverrideSchema, type Ability } from './common'

/** as 18 perícias e o atributo padrão de cada uma */
export const SKILL_DEFAULT_ABILITY = {
  acrobatics: 'dex',
  animalHandling: 'wis',
  arcana: 'int',
  athletics: 'str',
  deception: 'cha',
  history: 'int',
  insight: 'wis',
  intimidation: 'cha',
  investigation: 'int',
  medicine: 'wis',
  nature: 'int',
  perception: 'wis',
  performance: 'cha',
  persuasion: 'cha',
  religion: 'int',
  sleightOfHand: 'dex',
  stealth: 'dex',
  survival: 'wis',
} as const satisfies Record<string, Ability>

export type SkillId = keyof typeof SKILL_DEFAULT_ABILITY
export const SKILL_IDS = Object.keys(SKILL_DEFAULT_ABILITY) as SkillId[]

/** 0 sem proficiência, 1 proficiente, 2 especialista */
export const ProficiencyLevelSchema = z.literal([0, 1, 2])

const ModifierSchema = z.strictObject({
  bonus: z.number().int(),
  override: OverrideSchema,
  notes: z.string(),
})

export const AbilityEntrySchema = z.strictObject({
  base: z.number().int().min(1).max(30),
  bonus: z.number().int(),
  override: OverrideSchema,
  notes: z.string(),
  save: z.strictObject({
    proficient: z.boolean(),
    bonus: z.number().int(),
    override: OverrideSchema,
  }),
})
export const AbilitiesSchema = z.record(AbilitySchema, AbilityEntrySchema)

export const SkillEntrySchema = ModifierSchema.extend({
  ability: AbilitySchema,
  level: ProficiencyLevelSchema,
})
export const SkillsSchema = z.record(z.enum(SKILL_IDS), SkillEntrySchema)

const deathSaveCount = z.number().int().min(0).max(3)

export const HitPointsSchema = z.strictObject({
  max: CountSchema,
  current: CountSchema,
  temp: CountSchema,
})
export type HitPoints = z.infer<typeof HitPointsSchema>

export const CombatSchema = z.strictObject({
  hp: HitPointsSchema,
  deathSaves: z.strictObject({ successes: deathSaveCount, failures: deathSaveCount }),
  armorClass: ModifierSchema,
  initiative: ModifierSchema,
  proficiencyBonus: z.strictObject({ override: OverrideSchema }),
  // metros
  speed: z.strictObject({
    walk: MeasureSchema,
    bonus: z.number(),
    fly: MeasureSchema,
    swim: MeasureSchema,
    climb: MeasureSchema,
    notes: z.string(),
  }),
})
