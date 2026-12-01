import { formatRange, parseRange } from '../calc/units'
import type { Attack, DamageLine } from '../schema/combat'
import type { DistanceUnit } from '../schema/sheet'
import { parseInteger } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type DamageForm = Omit<DamageLine, 'bonus'> & { bonus: string }

export type AttackForm = Pick<
  Attack,
  'name' | 'kind' | 'mode' | 'ability' | 'proficient' | 'targetSave' | 'attackOverride' | 'dcOverride' | 'properties' | 'description'
> & { range: string; bonus: string; damage: DamageForm[] }

const BAD_BONUS = 'Use um número inteiro, como 2 ou -1.'

/** campo de bônus vazio é zero */
const readBonus = (text: string): number | null => (text.trim() === '' ? 0 : parseInteger(text))

const rangeText = (attack: Attack, unit: DistanceUnit) => (attack.range ? formatRange(attack.range, unit) : '')

export const attackToForm = (attack: Attack, unit: DistanceUnit): AttackForm => ({
  name: attack.name,
  kind: attack.kind,
  range: rangeText(attack, unit),
  mode: attack.mode,
  ability: attack.ability,
  proficient: attack.proficient,
  bonus: String(attack.bonus),
  targetSave: attack.targetSave,
  attackOverride: attack.attackOverride,
  dcOverride: attack.dcOverride,
  damage: attack.damage.map((line) => ({ ...line, bonus: String(line.bonus) })),
  properties: attack.properties,
  description: attack.description,
})

/** o ataque como o formulário está agora, para a conta aparecer antes de salvar; bônus ilegível conta como zero */
export const previewAttack = (form: AttackForm, base: Attack): Attack => ({
  ...base,
  ...form,
  range: base.range,
  bonus: readBonus(form.bonus) ?? 0,
  damage: form.damage.map((line) => ({ ...line, bonus: readBonus(line.bonus) ?? 0 })),
})

export function parseAttackForm(form: AttackForm, base: Attack, unit: DistanceUnit): Parsed<Attack> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  const bonus = readBonus(form.bonus)
  // por salvaguarda o campo não aparece, e um erro nele não teria onde ser mostrado
  if (bonus === null && form.mode === 'attack') errors.bonus = BAD_BONUS
  form.damage.forEach((line, index) => {
    if (readBonus(line.bonus) === null) errors[`damage.${index}.bonus`] = BAD_BONUS
  })

  return parsed(errors, () => ({
    ...previewAttack(form, base),
    bonus: bonus ?? base.bonus,
    // só relê o alcance se o texto mudou: a exibição arredonda, e reler trocaria 1 m por 0,999 m
    range: form.range === rangeText(base, unit) ? base.range : parseRange(form.range, unit),
  }))
}
