import type { Feature } from '../schema/combat'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type FeatureForm = Pick<Feature, 'name' | 'cost' | 'source' | 'description'> & {
  /** vazio = nenhum */
  resourceId: string
}

export const featureToForm = ({ name, cost, source, resourceId, description }: Feature): FeatureForm => ({
  name,
  cost,
  source,
  resourceId: resourceId ?? '',
  description,
})

export function parseFeatureForm(form: FeatureForm, base: Feature): Parsed<Feature> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED

  return parsed(errors, () => ({ ...base, ...form, resourceId: form.resourceId || null }))
}
