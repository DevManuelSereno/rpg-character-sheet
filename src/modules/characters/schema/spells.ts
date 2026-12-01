import { z } from 'zod'
import { AbilitySchema, CountSchema, IdSchema, MetaSchema, NameSchema, RangeSchema } from './common'

export const SLOT_LEVELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

const slotTotal = z.number().int().min(0).max(9)

export const SlotPoolSchema = z.strictObject({ total: slotTotal, used: CountSchema })

export const SpellSchema = z.strictObject({
  id: IdSchema,
  name: NameSchema,
  // 0 = truque
  level: z.number().int().min(0).max(9),
  school: z.string(),
  // classe da identidade que conjura; null = outra origem
  classId: z.string().nullable(),
  castingTime: z.string(),
  range: RangeSchema.nullable(),
  target: z.string(),
  duration: z.string(),
  components: z.strictObject({ v: z.boolean(), s: z.boolean(), m: z.boolean(), material: z.string() }),
  concentration: z.boolean(),
  ritual: z.boolean(),
  prepared: z.boolean(),
  alwaysPrepared: z.boolean(),
  resolution: z.enum(['none', 'attack', 'save']),
  targetSave: AbilitySchema,
  effect: z.string(),
  description: z.string(),
  meta: MetaSchema,
})
export type Spell = z.infer<typeof SpellSchema>

export const SpellcastingSchema = z.strictObject({
  slots: z.record(z.enum(SLOT_LEVELS), SlotPoolSchema),
  pact: z
    .strictObject({ level: z.number().int().min(1).max(9), total: slotTotal, used: CountSchema })
    .nullable(),
  spells: z.array(SpellSchema),
  notes: z.string(),
})
