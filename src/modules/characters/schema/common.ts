import { z } from 'zod'

export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
export const AbilitySchema = z.enum(ABILITIES)
export type Ability = z.infer<typeof AbilitySchema>

export const RulesSchema = z.enum(['2014', '2024', 'custom'])
export type Rules = z.infer<typeof RulesSchema>

export const IdSchema = z.string().min(1)

// null = sem valor manual; zero é um valor manual válido
export const OverrideSchema = z.number().int().nullable()

// edição das regras e procedência do conteúdo, para as fontes externas do pós-MVP
export const MetaSchema = z.object({
  rules: RulesSchema,
  origin: z.string().nullable(),
})
