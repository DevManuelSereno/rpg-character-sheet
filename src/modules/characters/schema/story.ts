import { z } from 'zod'
import { AbilitySchema, IdSchema, MeasureSchema, NameSchema, OverrideSchema } from './common'
import { ProficiencyLevelSchema } from './stats'

export const ABOUT_FIELDS = [
  'gender', 'age', 'height', 'weight', 'size', 'eyes', 'skin', 'hair', 'faith',
  'appearance', 'traits', 'ideals', 'bonds', 'flaws', 'backstory', 'extra',
] as const

export const StorySchema = z.strictObject({
  // a ordem do array é a ordem na tela
  noteCategories: z.array(z.strictObject({ id: IdSchema, name: NameSchema })),
  notes: z.array(z.strictObject({ id: IdSchema, categoryId: z.string(), title: NameSchema, text: z.string() })),
  about: z.record(z.enum(ABOUT_FIELDS), z.string()),
})

const texts = z.array(z.string())

// a exaustão não entra aqui: o nível em `exhaustion` é a única fonte dela
export const ConditionSchema = z.enum([
  'blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'incapacitated', 'invisible',
  'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'unconscious',
])
export type Condition = z.infer<typeof ConditionSchema>

export const TraitsSchema = z.strictObject({
  defenses: z.strictObject({
    resistances: texts,
    vulnerabilities: texts,
    immunities: texts,
    conditionImmunities: texts,
    details: z.string(),
  }),
  conditions: z.array(ConditionSchema),
  exhaustion: z.number().int().min(0).max(6),
  passiveOverrides: z.strictObject({
    insight: OverrideSchema,
    investigation: OverrideSchema,
    perception: OverrideSchema,
  }),
  senses: z.array(z.strictObject({ id: IdSchema, name: NameSchema, rangeM: MeasureSchema.nullable() })),
  tools: z.array(
    z.strictObject({
      id: IdSchema,
      name: NameSchema,
      ability: AbilitySchema,
      level: ProficiencyLevelSchema,
      bonus: z.number().int(),
      override: OverrideSchema,
    }),
  ),
  proficiencies: z.strictObject({ weapons: texts, armor: texts, languages: texts, other: texts }),
})
