import { z } from 'zod'
import { ABILITIES, RulesSchema, type Ability } from '../schema/common'
import type { NewCharacter } from '../schema/factory'

/** campos do formulário na ordem da tela: o foco vai para o primeiro com erro */
export const FIELD_ORDER = ['name', 'className', 'level', 'rules', 'species', 'background', ...ABILITIES] as const
export type FieldName = (typeof FIELD_ORDER)[number]
export type FieldErrors = Partial<Record<FieldName, string>>

/** o formulário entrega texto; só dígitos, dentro da faixa */
const whole = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .transform(Number)
    .refine((value) => value >= min && value <= max, message)

const abilityField = () => whole(1, 30, 'De 1 a 30.')

const FormSchema = z.object({
  name: z.string().trim().min(1, 'Dê um nome ao personagem.'),
  className: z.string().trim(),
  level: whole(1, 20, 'Use um nível de 1 a 20.'),
  rules: RulesSchema,
  species: z.string().trim(),
  background: z.string().trim(),
  str: abilityField(),
  dex: abilityField(),
  con: abilityField(),
  int: abilityField(),
  wis: abilityField(),
  cha: abilityField(),
})

export type ParsedNewCharacter = { ok: true; input: NewCharacter } | { ok: false; errors: FieldErrors }

export function parseNewCharacter(values: Record<string, string>): ParsedNewCharacter {
  const result = FormSchema.safeParse(values)
  if (!result.success) {
    const errors: FieldErrors = {}
    for (const issue of result.error.issues) {
      const field = issue.path[0] as FieldName
      errors[field] ??= issue.message
    }
    return { ok: false, errors }
  }

  const { str, dex, con, int, wis, cha, ...rest } = result.data
  const abilities: Record<Ability, number> = { str, dex, con, int, wis, cha }
  return { ok: true, input: { ...rest, abilities } }
}

export const firstInvalid = (errors: FieldErrors): FieldName | undefined =>
  FIELD_ORDER.find((field) => errors[field] !== undefined)
