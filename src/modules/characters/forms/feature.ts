import type { Feature } from '../schema/combat'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type FeatureForm = Pick<Feature, 'name' | 'cost' | 'source' | 'sourceDetail' | 'description'> & {
  /** vazio = nenhum */
  resourceId: string
  rules: Feature['meta']['rules']
}

export const featureToForm = ({ name, cost, source, sourceDetail, resourceId, description, meta }: Feature): FeatureForm => ({
  name,
  cost,
  source,
  sourceDetail,
  resourceId: resourceId ?? '',
  description,
  rules: meta.rules,
})

export function parseFeatureForm(form: FeatureForm, base: Feature): Parsed<Feature> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED

  const { rules, resourceId, ...fields } = form
  return parsed(errors, () => ({
    ...base,
    ...fields,
    resourceId: resourceId || null,
    meta: { ...base.meta, rules },
  }))
}
