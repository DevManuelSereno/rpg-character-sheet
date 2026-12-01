import { setHitDice } from '../actions/adjustments'
import { setHitDiceTotal, setMaxHp } from '../actions/hit-points'
import { hitDiceTotal } from '../calc/abilities'
import { formatDistance, parseDistance } from '../calc/units'
import type { ClassEntry } from '../schema/identity'
import type { CharacterSheet, DistanceUnit } from '../schema/sheet'
import { parseInteger } from './numbers'

/**
 * A leitura de um ajuste é tolerante: o valor é sempre válido (o campo ilegível fica como estava),
 * para a prévia calcular enquanto se digita. Só aplica quem não tem erro.
 */
export type Read<T> = { value: T; errors: Record<string, string> }
type Errors = Record<string, string>

type Combat = CharacterSheet['combat']
type AbilityEntry = CharacterSheet['abilities']['str']
type SkillEntry = CharacterSheet['skills']['arcana']

type Limits = { min: number; max: number; empty?: number }
const BONUS: Limits = { min: -99, max: 999, empty: 0 }

/** o valor anterior continua aceito mesmo fora dos limites, enquanto ninguém mexer nele */
function readInt(text: string, { min, max, empty }: Limits, base: number, key: string, errors: Errors): number {
  if (empty !== undefined && text.trim() === '') return empty
  const value = parseInteger(text)
  if (value !== null && (value === base || (value >= min && value <= max))) return value
  errors[key] = `Use um número de ${min} a ${max}.`
  return base
}

export type OverrideForm = { custom: boolean; text: string }

export const overrideToForm = (override: number | null): OverrideForm => ({
  custom: override !== null,
  text: override === null ? '' : String(override),
})

export function readOverride(form: OverrideForm, base: number | null, key: string, errors: Errors): number | null {
  if (!form.custom) return null
  const value = parseInteger(form.text)
  if (value !== null && (value === base || (value >= BONUS.min && value <= BONUS.max))) return value
  errors[key] = `Use um número de ${BONUS.min} a ${BONUS.max}.`
  return base
}

export type AbilityForm = {
  base: string
  bonus: string
  override: OverrideForm
  notes: string
  saveProficient: boolean
  saveBonus: string
  saveOverride: OverrideForm
}

export const abilityToForm = ({ base, bonus, override, notes, save }: AbilityEntry): AbilityForm => ({
  base: String(base),
  bonus: String(bonus),
  override: overrideToForm(override),
  notes,
  saveProficient: save.proficient,
  saveBonus: String(save.bonus),
  saveOverride: overrideToForm(save.override),
})

export function readAbility(form: AbilityForm, entry: AbilityEntry): Read<AbilityEntry> {
  const errors: Errors = {}
  const value = {
    ...entry,
    base: readInt(form.base, { min: 1, max: 30 }, entry.base, 'base', errors),
    bonus: readInt(form.bonus, BONUS, entry.bonus, 'bonus', errors),
    override: readOverride(form.override, entry.override, 'override', errors),
    notes: form.notes,
    save: {
      proficient: form.saveProficient,
      bonus: readInt(form.saveBonus, BONUS, entry.save.bonus, 'saveBonus', errors),
      override: readOverride(form.saveOverride, entry.save.override, 'saveOverride', errors),
    },
  }
  return { value, errors }
}

export type ModifierForm = { bonus: string; override: OverrideForm; notes: string }

export const modifierToForm = ({ bonus, override, notes }: Combat['armorClass']): ModifierForm => ({
  bonus: String(bonus),
  override: overrideToForm(override),
  notes,
})

export function readModifier(form: ModifierForm, entry: Combat['armorClass']): Read<Combat['armorClass']> {
  const errors: Errors = {}
  const value = {
    ...entry,
    bonus: readInt(form.bonus, BONUS, entry.bonus, 'bonus', errors),
    override: readOverride(form.override, entry.override, 'override', errors),
    notes: form.notes,
  }
  return { value, errors }
}

export type SkillForm = ModifierForm & Pick<SkillEntry, 'ability' | 'level'>

export const skillToForm = (entry: SkillEntry): SkillForm => ({
  ...modifierToForm(entry),
  ability: entry.ability,
  level: entry.level,
})

export function readSkill(form: SkillForm, entry: SkillEntry): Read<SkillEntry> {
  const { value, errors } = readModifier(form, entry)
  return { value: { ...entry, ...value, ability: form.ability, level: form.level }, errors }
}

const SPEEDS = ['walk', 'bonus', 'fly', 'swim', 'climb'] as const
export type SpeedForm = Record<(typeof SPEEDS)[number], string> & { notes: string }

export const speedToForm = (speed: Combat['speed'], unit: DistanceUnit): SpeedForm => ({
  walk: formatDistance(speed.walk, unit),
  bonus: formatDistance(speed.bonus, unit),
  fly: formatDistance(speed.fly, unit),
  swim: formatDistance(speed.swim, unit),
  climb: formatDistance(speed.climb, unit),
  notes: speed.notes,
})

export function readSpeed(form: SpeedForm, speed: Combat['speed'], unit: DistanceUnit): Read<Combat['speed']> {
  const errors: Errors = {}
  const value = { ...speed, notes: form.notes }

  for (const field of SPEEDS) {
    const text = form[field]
    // só relê o que mudou: a exibição arredonda
    if (text === formatDistance(speed[field], unit)) continue
    const meters = text.trim() === '' ? 0 : parseDistance(text, unit)
    if (meters === null || (meters < 0 && field !== 'bonus')) {
      errors[field] = 'Use uma distância como 9 m, 30 ft ou 6 qd.'
    } else {
      value[field] = meters
    }
  }

  return { value, errors }
}

export type HitDiceForm = { classId: string; name: string; hitDie: string; total: string; used: string }
export type HitPointsForm = { max: string; dice: HitDiceForm[] }

export const hitPointsToForm = (sheet: CharacterSheet): HitPointsForm => ({
  max: String(sheet.combat.hp.max),
  dice: sheet.identity.classes.map((entry) => ({
    classId: entry.id,
    name: entry.name.trim() || 'Classe sem nome',
    hitDie: String(entry.hitDie),
    total: String(hitDiceTotal(entry).value),
    used: String(entry.hitDiceUsed),
  })),
})

/** devolve a ficha já ajustada; só passa pelas ações o que mudou, para abrir e aplicar não mexer em nada */
export function readHitPoints(
  form: HitPointsForm,
  sheet: CharacterSheet,
): Read<CharacterSheet> & { warnings: string[] } {
  const errors: Errors = {}
  const warnings: string[] = []
  let value = sheet

  const { max } = sheet.combat.hp
  const typedMax = readInt(form.max, { min: 0, max: 9999 }, max, 'max', errors)
  if (typedMax !== max) value = setMaxHp(value, typedMax)

  form.dice.forEach((dice, index) => {
    const entry = sheet.identity.classes.find((candidate) => candidate.id === dice.classId)
    if (!entry) return
    const computed = hitDiceTotal(entry).value
    const total = readInt(dice.total, { min: 0, max: 20 }, computed, `dice.${index}.total`, errors)
    const used = readInt(dice.used, { min: 0, max: 20 }, entry.hitDiceUsed, `dice.${index}.used`, errors)
    const hitDie = Number(dice.hitDie) as ClassEntry['hitDie']

    if (total !== computed) value = setHitDiceTotal(value, entry.id, total)
    if (used !== entry.hitDiceUsed || hitDie !== entry.hitDie) value = setHitDice(value, entry.id, hitDie, used)
    if (used > total) warnings.push(`${dice.name}: há mais dados gastos (${used}) que o total (${total}).`)
  })

  return { value, errors, warnings }
}
