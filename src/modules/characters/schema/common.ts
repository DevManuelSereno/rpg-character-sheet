import { z } from 'zod'

export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
export const AbilitySchema = z.enum(ABILITIES)
export type Ability = z.infer<typeof AbilitySchema>

export const RulesSchema = z.enum(['2014', '2024', 'custom'])
export type Rules = z.infer<typeof RulesSchema>

export const IdSchema = z.string().min(1)
export const NameSchema = z.string().refine((value) => value.trim().length > 0)

export const CountSchema = z.number().int().min(0)
export const MeasureSchema = z.number().min(0)

// distâncias em metros; o que não é distância ("Toque") fica como texto
export const RangeSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('distance'), meters: MeasureSchema, longMeters: MeasureSchema.nullable() }),
  // sem alcance é null, nunca texto vazio
  z.strictObject({ type: z.literal('text'), text: z.string().min(1) }),
])
export type Range = z.infer<typeof RangeSchema>

// null = sem valor manual; zero é um valor manual válido
export const OverrideSchema = z.number().int().nullable()

// edição das regras e procedência do conteúdo, para as fontes externas do pós-MVP
export const MetaSchema = z.strictObject({
  rules: RulesSchema,
  origin: z.string().nullable(),
})
