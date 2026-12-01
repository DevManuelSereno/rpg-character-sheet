import { z } from 'zod'
import { AbilitySchema, CountSchema, IdSchema, NameSchema, OverrideSchema, RulesSchema } from './common'

export const SpellcastingAbilitySchema = z.strictObject({
  ability: AbilitySchema,
  dcOverride: OverrideSchema,
  attackOverride: OverrideSchema,
  maxPrepared: CountSchema.nullable(),
})

export const ClassEntrySchema = z.strictObject({
  id: IdSchema,
  name: z.string(),
  subclass: z.string(),
  level: z.number().int().min(1).max(20),
  rules: RulesSchema,
  hitDie: z.literal([6, 8, 10, 12]),
  // null = o nível da classe
  hitDiceTotal: CountSchema.nullable(),
  hitDiceUsed: CountSchema,
  casting: SpellcastingAbilitySchema.nullable(),
})
export type ClassEntry = z.infer<typeof ClassEntrySchema>

export const IdentitySchema = z.strictObject({
  name: NameSchema,
  pronouns: z.string(),
  playerName: z.string(),
  alignment: z.string(),
  background: z.string(),
  species: z.string(),
  subspecies: z.string(),
  speciesRules: RulesSchema,
  xp: CountSchema.nullable(),
  xpNext: CountSchema.nullable(),
  inspiration: z.boolean(),
  classes: z.array(ClassEntrySchema),
})
export type Identity = z.infer<typeof IdentitySchema>
