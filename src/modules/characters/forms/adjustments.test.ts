import { describe, expect, test } from 'vitest'
import { demoSheet } from '../fixtures/demo'
import type { CharacterSheet } from '../schema/sheet'
import {
  abilityToForm,
  hitPointsToForm,
  modifierToForm,
  overrideToForm,
  readAbility,
  readHitPoints,
  readModifier,
  readOverride,
  readSkill,
  readSpeed,
  skillToForm,
  speedToForm,
} from './adjustments'

const sheet = () => demoSheet()
const ability = () => sheet().abilities.con
const speed = () => ({ ...sheet().combat.speed, walk: 1, bonus: -1.5, fly: 0 })

describe('abrir e aplicar sem mexer não muda nada', () => {
  test('atributo, perícia e modificador', () => {
    const skill = { ...sheet().skills.arcana, override: 0, bonus: -2, notes: 'x' }

    expect(readAbility(abilityToForm(ability()), ability())).toEqual({ value: ability(), errors: {} })
    expect(readSkill(skillToForm(skill), skill)).toEqual({ value: skill, errors: {} })
    expect(readModifier(modifierToForm(sheet().combat.armorClass), sheet().combat.armorClass)).toEqual({
      value: sheet().combat.armorClass,
      errors: {},
    })
  })

  test.each(['m', 'ft', 'sq'] as const)('deslocamento em %s', (unit) => {
    expect(readSpeed(speedToForm(speed(), unit), speed(), unit)).toEqual({ value: speed(), errors: {} })
  })

  test('pontos de vida, inclusive sem PV definido', () => {
    const unset: CharacterSheet = { ...sheet(), combat: { ...sheet().combat, hp: { max: 0, current: 0, temp: 0 } } }

    for (const current of [sheet(), unset]) {
      expect(readHitPoints(hitPointsToForm(current), current)).toEqual({ value: current, errors: {}, warnings: [] })
    }
  })
})

describe('valor meu', () => {
  test('ligado vale o digitado, desligado volta ao calculado', () => {
    const errors = {}

    expect(readOverride({ custom: true, text: '−1' }, null, 'override', errors)).toBe(-1)
    expect(readOverride({ custom: false, text: '7' }, 7, 'override', errors)).toBeNull()
    expect(errors).toEqual({})
  })

  test.each(['', 'x', '1000'])('recusa %j e mantém o anterior', (text) => {
    const errors: Record<string, string> = {}

    expect(readOverride({ custom: true, text }, 5, 'override', errors)).toBe(5)
    expect(errors.override).toMatch(/\S/)
  })

  test('começa desligado quando não há valor manual, e zero é um valor', () => {
    expect(overrideToForm(null)).toEqual({ custom: false, text: '' })
    expect(overrideToForm(0)).toEqual({ custom: true, text: '0' })
  })
})

describe('campos inválidos', () => {
  test('o atributo aponta cada campo e a prévia fica com o valor anterior', () => {
    const form = { ...abilityToForm(ability()), base: '31', bonus: 'x', saveBonus: '2' }

    const read = readAbility(form, ability())

    expect(Object.keys(read.errors)).toEqual(['base', 'bonus'])
    expect(read.value).toMatchObject({ base: 18, bonus: 0, save: { bonus: 2 } })
  })

  test('bônus vazio é zero, base vazia é erro', () => {
    const base = { ...ability(), bonus: 3 }
    const read = readAbility({ ...abilityToForm(base), base: '', bonus: '' }, base)

    expect(Object.keys(read.errors)).toEqual(['base'])
    expect(read.value.bonus).toBe(0)
  })

  test('o deslocamento lê qualquer unidade e só aceita negativo no outro bônus', () => {
    const form = { ...speedToForm(speed(), 'm'), walk: '30 ft', bonus: '-5 ft', fly: '-3', swim: 'rápido' }

    const read = readSpeed(form, speed(), 'm')

    expect(read.value).toMatchObject({ walk: 9, bonus: -1.5, fly: 0 })
    expect(Object.keys(read.errors)).toEqual(['fly', 'swim'])
  })

  test('deslocamento vazio é zero', () => {
    const base = { ...speed(), fly: 18 }

    expect(readSpeed({ ...speedToForm(base, 'm'), fly: '' }, base, 'm').value.fly).toBe(0)
  })
})

describe('pontos de vida', () => {
  const form = () => hitPointsToForm(sheet())

  test('baixar o máximo apara o atual', () => {
    expect(readHitPoints({ ...form(), max: '10' }, sheet()).value.combat.hp).toMatchObject({ max: 10, current: 10 })
  })

  test('um total igual ao nível volta a ser calculado', () => {
    const manual = readHitPoints({ ...form(), dice: [{ ...form().dice[0]!, total: '5' }] }, sheet()).value
    expect(manual.identity.classes[0]!.hitDiceTotal).toBe(5)

    const back = readHitPoints({ ...hitPointsToForm(manual), dice: [{ ...form().dice[0]!, total: '3' }] }, manual).value
    expect(back.identity.classes[0]!.hitDiceTotal).toBeNull()
  })

  test('gasto acima do total avisa e não impede', () => {
    const read = readHitPoints({ ...form(), dice: [{ ...form().dice[0]!, used: '5', hitDie: '10' }] }, sheet())

    expect(read.errors).toEqual({})
    expect(read.warnings).toEqual([expect.stringContaining('Mago')])
    expect(read.value.identity.classes[0]).toMatchObject({ hitDiceUsed: 5, hitDie: 10 })
  })

  test('aponta o campo inválido de cada classe', () => {
    const read = readHitPoints(
      { max: 'x', dice: [{ ...form().dice[0]!, total: '-1', used: '' }] },
      sheet(),
    )

    expect(Object.keys(read.errors)).toEqual(['max', 'dice.0.total', 'dice.0.used'])
    expect(read.value).toEqual(sheet())
  })
})
