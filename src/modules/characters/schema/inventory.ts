import { z } from 'zod'
import { CountSchema, IdSchema, MeasureSchema, MetaSchema, NameSchema } from './common'

export const CoinSchema = z.enum(['cp', 'sp', 'ep', 'gp', 'pp'])
export type Coin = z.infer<typeof CoinSchema>

const itemBase = {
  id: IdSchema,
  name: NameSchema,
  quantity: CountSchema,
  // peso de uma unidade, em kg
  weightKg: MeasureSchema,
  value: z.strictObject({ amount: MeasureSchema, coin: CoinSchema }),
  equipped: z.boolean(),
  requiresAttunement: z.boolean(),
  attuned: z.boolean(),
  description: z.string(),
  meta: MetaSchema,
}

export const ItemSchema = z.discriminatedUnion('type', [
  z.strictObject({ ...itemBase, type: z.literal('weapon'), damage: z.string(), properties: z.string() }),
  z.strictObject({ ...itemBase, type: z.literal('armor'), category: z.enum(['light', 'medium', 'heavy']), baseAc: CountSchema }),
  z.strictObject({ ...itemBase, type: z.literal('shield'), acBonus: z.number().int() }),
  z.strictObject({ ...itemBase, type: z.literal('gear') }),
  z.strictObject({ ...itemBase, type: z.literal('consumable') }),
  z.strictObject({ ...itemBase, type: z.literal('tool') }),
])
export type Item = z.infer<typeof ItemSchema>

export const InventorySchema = z.strictObject({
  coins: z.record(CoinSchema, CountSchema),
  items: z.array(ItemSchema),
  // kg; null = calculada pela Força
  capacityOverride: MeasureSchema.nullable(),
  countCoins: z.boolean(),
  otherPossessions: z.string(),
})
