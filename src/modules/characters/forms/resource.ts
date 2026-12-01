import type { Resource } from '../schema/combat'
import { parseInteger } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type ResourceForm = Pick<Resource, 'name' | 'recover'> & { total: string }

const MAX_TOTAL = 20

export const resourceToForm = ({ name, total, recover }: Resource): ResourceForm => ({
  name,
  total: String(total),
  recover,
})

export function parseResourceForm(form: ResourceForm, base: Resource): Parsed<Resource> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  const total = parseInteger(form.total)
  // um total que já era maior continua aceito enquanto ninguém mexer nele
  const valid = total !== null && (total === base.total || (total >= 1 && total <= MAX_TOTAL))
  if (!valid) errors.total = `Use um número de 1 a ${MAX_TOTAL}.`

  return parsed(errors, () => ({ ...base, name: form.name, recover: form.recover, total: total! }))
}
