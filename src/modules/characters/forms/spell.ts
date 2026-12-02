import { formatRange, parseRange } from '../calc/units'
import type { Ability, Rules } from '../schema/common'
import type { DistanceUnit } from '../schema/sheet'
import type { Spell } from '../schema/spells'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type SpellForm = Pick<
  Spell,
  'name' | 'level' | 'school' | 'castingTime' | 'target' | 'duration' | 'concentration' | 'ritual' | 'prepared'
  | 'alwaysPrepared' | 'resolution' | 'effect' | 'description'
> & {
  /** vazio = outra origem */
  classId: string
  range: string
  v: boolean
  s: boolean
  m: boolean
  material: string
  targetSave: Ability
  rules: Rules
}

const rangeText = (spell: Spell, unit: DistanceUnit) => (spell.range ? formatRange(spell.range, unit) : '')

export const spellToForm = (spell: Spell, unit: DistanceUnit): SpellForm => ({
  name: spell.name,
  level: spell.level,
  school: spell.school,
  classId: spell.classId ?? '',
  castingTime: spell.castingTime,
  range: rangeText(spell, unit),
  target: spell.target,
  duration: spell.duration,
  v: spell.components.v,
  s: spell.components.s,
  m: spell.components.m,
  material: spell.components.material,
  concentration: spell.concentration,
  ritual: spell.ritual,
  prepared: spell.prepared,
  alwaysPrepared: spell.alwaysPrepared,
  resolution: spell.resolution,
  targetSave: spell.targetSave,
  effect: spell.effect,
  description: spell.description,
  rules: spell.meta.rules,
})

export function parseSpellForm(form: SpellForm, base: Spell, unit: DistanceUnit): Parsed<Spell> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED

  return parsed(errors, () => ({
    ...base,
    name: form.name,
    level: form.level,
    school: form.school,
    classId: form.classId === '' ? null : form.classId,
    castingTime: form.castingTime,
    // só relê o alcance se o texto mudou: a exibição arredonda, e reler trocaria 1 m por 0,999 m
    range: form.range === rangeText(base, unit) ? base.range : parseRange(form.range, unit),
    target: form.target,
    duration: form.duration,
    components: { v: form.v, s: form.s, m: form.m, material: form.material },
    concentration: form.concentration,
    ritual: form.ritual,
    prepared: form.prepared,
    alwaysPrepared: form.alwaysPrepared,
    resolution: form.resolution,
    targetSave: form.targetSave,
    effect: form.effect,
    description: form.description,
    meta: { ...base.meta, rules: form.rules },
  }))
}
