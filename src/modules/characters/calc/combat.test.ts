import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { Attack, DamageLine } from '../schema/combat'
import { attackDc, attackRoll, damageText } from './combat'

const line = (change: Partial<DamageLine> = {}): DamageLine => ({ dice: '1d4', addAbility: true, bonus: 0, type: 'perfurante', ...change })
const attack = (change: Partial<Attack> = {}): Attack => ({
  id: 'a1', name: 'Adaga', kind: 'melee', range: null, mode: 'attack', ability: 'dex', proficient: true, bonus: 0,
  targetSave: 'wis', attackOverride: null, dcOverride: null, damage: [line()], properties: '', description: '',
  meta: { rules: '2024', origin: null }, ...change,
})
const touch = attack({ name: 'Toque Arrepiante', kind: 'spell', ability: 'int', damage: [line({ dice: '1d8' })] })

describe('jogada de ataque', () => {
  test('reproduz os ataques do Zumber', () => {
    expect([attackRoll(zumber(), attack()).value, attackRoll(zumber(), touch).value]).toEqual([4, 6])
  })

  test('sem proficiência não soma o bônus; o bônus extra soma', () => {
    expect(attackRoll(zumber(), attack({ proficient: false, bonus: 1 }))).toMatchObject({
      value: 3,
      parts: [{ key: 'ability', value: 2 }, { key: 'proficiency', value: 0 }, { key: 'bonus', value: 1 }],
    })
  })

  test('aceita valor manual', () => {
    expect(attackRoll(zumber(), attack({ attackOverride: 5 }))).toMatchObject({ calculated: 4, value: 5 })
  })
})

describe('CD do ataque', () => {
  test('é 8 mais proficiência mais atributo, sem o bônus de acerto', () => {
    expect(attackDc(zumber(), attack({ mode: 'save', ability: 'int', proficient: false, bonus: 3 })).value).toBe(14)
  })

  test('cada modo tem o seu valor manual', () => {
    const both = attack({ attackOverride: 9, dcOverride: 17 })
    expect([attackRoll(zumber(), both).value, attackDc(zumber(), both).value]).toEqual([9, 17])
  })
})

describe('texto do dano', () => {
  test('junta os dados e o modificador', () => {
    expect(damageText(zumber(), attack(), line())).toBe('1d4+2')
    expect(damageText(zumber(), touch, line({ dice: '1d8' }))).toBe('1d8+4')
  })

  test('soma o bônus ao modificador', () => {
    expect(damageText(zumber(), attack(), line({ bonus: 1 }))).toBe('1d4+3')
  })

  test('usa o sinal de menos verdadeiro', () => {
    expect(damageText(zumber(), attack({ ability: 'str' }), line({ dice: '1d6' }))).toBe('1d6−1')
  })

  test('sem modificador, mostra só os dados', () => {
    expect(damageText(zumber(), attack(), line({ dice: '1d8', addAbility: false }))).toBe('1d8')
  })

  test('sem dados, mostra só o número', () => {
    expect(damageText(zumber(), attack(), line({ dice: ' ', addAbility: false, bonus: 3 }))).toBe('3')
    expect(damageText(zumber(), attack(), line({ dice: '', addAbility: false }))).toBe('0')
  })

  test('dano sem dados nunca é negativo', () => {
    expect(damageText(zumber(), attack({ ability: 'str' }), line({ dice: '' }))).toBe('0')
  })
})
