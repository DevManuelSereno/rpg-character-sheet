import type { CharacterSheet } from '../schema/sheet'
import { parseInteger } from './numbers'
import { parsed, type Parsed } from './parsed'

type Mastery = CharacterSheet['mastery']['items'][number]
export type MasteryForm = Pick<Mastery, 'weapon' | 'property'>

const MAX_LIMIT = 20

export const masteryToForm = ({ weapon, property }: Mastery): MasteryForm => ({ weapon, property })

export function parseMasteryForm(form: MasteryForm, base: Mastery): Parsed<Mastery> {
  const errors: Record<string, string> = {}
  if (!form.weapon.trim()) errors.weapon = 'Diga a arma para salvar.'
  if (!form.property.trim()) errors.property = 'Diga a propriedade de maestria.'

  return parsed(errors, () => ({ ...base, ...form }))
}

/** vazio é sem limite */
export function parseMasteryMax(text: string): Parsed<number | null> {
  if (text.trim() === '') return { ok: true, value: null }
  const max = parseInteger(text)
  if (max !== null && max >= 1 && max <= MAX_LIMIT) return { ok: true, value: max }
  return { ok: false, errors: { max: `Use um número de 1 a ${MAX_LIMIT}, ou deixe em branco.` } }
}
