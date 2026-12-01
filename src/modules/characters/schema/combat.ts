import { z } from 'zod'
import { AbilitySchema, CountSchema, IdSchema, MetaSchema, NameSchema, OverrideSchema, RangeSchema } from './common'

export const DamageLineSchema = z.strictObject({
  dice: z.string(),
  addAbility: z.boolean(),
  bonus: z.number().int(),
  type: z.string(),
})
export type DamageLine = z.infer<typeof DamageLineSchema>

export const AttackSchema = z.strictObject({
  id: IdSchema,
  name: NameSchema,
  kind: z.enum(['melee', 'ranged', 'spell']),
  range: RangeSchema.nullable(),
  // jogada de ataque ou salvaguarda do alvo (CD)
  mode: z.enum(['attack', 'save']),
  ability: AbilitySchema,
  proficient: z.boolean(),
  bonus: z.number().int(),
  targetSave: AbilitySchema,
  // um manual para cada modo, para trocar de modo não reaproveitar o número errado
  attackOverride: OverrideSchema,
  dcOverride: OverrideSchema,
  damage: z.array(DamageLineSchema),
  properties: z.string(),
  description: z.string(),
  meta: MetaSchema,
})
export type Attack = z.infer<typeof AttackSchema>

/** característica e ação do Combate são o mesmo registro: custo diferente de "none" aparece no Combate */
export const FeatureSchema = z.strictObject({
  id: IdSchema,
  name: NameSchema,
  source: z.enum(['class', 'species', 'feat', 'item', 'other']),
  sourceDetail: z.string(),
  cost: z.enum(['none', 'action', 'bonus', 'reaction', 'free']),
  resourceId: z.string().nullable(),
  description: z.string(),
  meta: MetaSchema,
})
export type Feature = z.infer<typeof FeatureSchema>

export const ResourceSchema = z.strictObject({
  id: IdSchema,
  name: NameSchema,
  total: z.number().int().min(1),
  used: CountSchema,
  recover: z.enum(['short', 'long', 'manual']),
})
export type Resource = z.infer<typeof ResourceSchema>

export const MasterySchema = z.strictObject({
  items: z.array(z.strictObject({ id: IdSchema, weapon: NameSchema, property: z.string() })),
  max: z.number().int().min(1).nullable(),
})
