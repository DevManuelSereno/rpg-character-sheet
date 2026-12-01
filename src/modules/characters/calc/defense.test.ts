import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { Item } from '../schema/inventory'
import type { CharacterSheet } from '../schema/sheet'
import { armorClass, hitPointBar, hitPointStatus, walkSpeed } from './defense'

const base = {
  quantity: 1, weightKg: 0, value: { amount: 0, coin: 'gp' as const }, equipped: true,
  requiresAttunement: false, attuned: false, description: '', meta: { rules: '2024' as const, origin: null },
}
const armor = (category: 'light' | 'medium' | 'heavy', baseAc: number, id = category as string): Item =>
  ({ ...base, id, name: id, type: 'armor', category, baseAc })
const shield: Item = { ...base, id: 'shield', name: 'Escudo', type: 'shield', acBonus: 2 }

/** o Zumber (Destreza 15) com a Destreza e o equipamento pedidos */
function wearing(items: Item[], dex = 15): CharacterSheet {
  const sheet = zumber()
  sheet.abilities.dex.base = dex
  sheet.inventory.items = items
  return sheet
}

describe('Classe de Armadura', () => {
  test('sem armadura é 10 mais Destreza', () => {
    expect(armorClass(zumber())).toMatchObject({
      value: 12,
      parts: [{ key: 'base', value: 10 }, { key: 'ability', value: 2 }, { key: 'bonus', value: 0 }],
    })
  })

  test('armadura leve soma toda a Destreza', () => {
    expect(armorClass(wearing([armor('light', 11)], 18)).value).toBe(15)
  })

  test('armadura média soma no máximo +2 de Destreza', () => {
    expect(armorClass(wearing([armor('medium', 14)], 18)).value).toBe(16)
    expect(armorClass(wearing([armor('medium', 14)], 12)).value).toBe(15)
  })

  test('armadura pesada ignora a Destreza, mesmo negativa', () => {
    expect(armorClass(wearing([armor('heavy', 16)], 18)).value).toBe(16)
    expect(armorClass(wearing([armor('heavy', 16)], 8)).value).toBe(16)
  })

  test.each(['light', 'medium'] as const)('armadura %s aplica a Destreza negativa', (category) => {
    expect(armorClass(wearing([armor(category, 12)], 8)).value).toBe(11)
  })

  test('escudo soma com e sem armadura', () => {
    expect(armorClass(wearing([shield])).value).toBe(14)
    expect(armorClass(wearing([armor('light', 11), shield])).value).toBe(15)
  })

  test('o que não está equipado não conta', () => {
    expect(armorClass(wearing([{ ...armor('heavy', 18), equipped: false }, { ...shield, equipped: false }])).value).toBe(12)
  })

  test('com duas armaduras equipadas, só a primeira conta', () => {
    expect(armorClass(wearing([armor('heavy', 16, 'a'), armor('heavy', 18, 'b')])).value).toBe(16)
  })

  test('soma o outro bônus e aceita valor manual', () => {
    const sheet = zumber()
    sheet.combat.armorClass.bonus = 1
    expect(armorClass(sheet).value).toBe(13)
    sheet.combat.armorClass.override = 10
    expect(armorClass(sheet)).toMatchObject({ calculated: 13, value: 10, overridden: true })
  })
})

describe('deslocamento', () => {
  test('soma o bônus à caminhada', () => {
    const sheet = zumber()
    sheet.combat.speed.bonus = -1.5
    expect(walkSpeed(sheet)).toBe(7.5)
  })

  test('não fica negativo', () => {
    const sheet = zumber()
    sheet.combat.speed.bonus = -30
    expect(walkSpeed(sheet)).toBe(0)
  })
})

describe('barra dos pontos de vida', () => {
  test.each([
    ['cheia', 24, 24, 0, 1, 0],
    ['pela metade, com temporários na ponta', 12, 24, 6, 0.5, 0.25],
    ['encolhe quando atual e temporários passam do máximo', 24, 24, 8, 0.75, 0.25],
    ['vazia com o personagem caído', 0, 24, 0, 0, 0],
    ['vazia sem PV definido', 5, 0, 3, 0, 0],
  ])('%s', (_, current, max, temp, filled, extra) => {
    expect(hitPointBar({ current, max, temp })).toEqual({ current: filled, temp: extra })
  })
})

describe('estado dos pontos de vida', () => {
  test.each([
    [24, 24, 'healthy'],
    [13, 24, 'healthy'],
    [12, 24, 'wounded'],
    [6, 24, 'wounded'],
    [5, 24, 'critical'],
    [0, 24, 'down'],
    [30, 24, 'healthy'],
    [0, 0, 'unset'],
    [5, 0, 'unset'],
  ])('%i de %i é %s', (current, max, status) => {
    expect(hitPointStatus({ current, max, temp: 0 })).toBe(status)
  })
})
