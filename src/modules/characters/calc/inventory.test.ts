import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { Item } from '../schema/inventory'
import type { CharacterSheet } from '../schema/sheet'
import { attunement, carryingCapacity, displacedBy, itemTotals, loadStatus, matchesFilter, setEquipped, totalWeightKg } from './inventory'

const base = {
  quantity: 1, weightKg: 0, value: { amount: 0, coin: 'gp' as Item['value']['coin'] }, equipped: false,
  requiresAttunement: false, attuned: false, description: '', meta: { rules: '2024' as const, origin: null },
}
const gear = (id: string, change: Partial<typeof base> = {}): Item => ({ ...base, ...change, id, name: id, type: 'gear' })
const armor = (id: string, equipped: boolean): Item => ({ ...base, id, name: id, type: 'armor', category: 'light', baseAc: 11, equipped })
const shield = (id: string, equipped: boolean): Item => ({ ...base, id, name: id, type: 'shield', acBonus: 2, equipped })
const weapon = (id: string, equipped: boolean): Item => ({ ...base, id, name: id, type: 'weapon', damage: '', properties: '', equipped })

function carrying(items: Item[], coins: Partial<CharacterSheet['inventory']['coins']> = {}): CharacterSheet {
  const sheet = zumber()
  sheet.inventory.items = items
  Object.assign(sheet.inventory.coins, coins)
  return sheet
}

describe('peso carregado', () => {
  test('multiplica o peso pela quantidade', () => {
    expect(totalWeightKg(carrying([gear('a', { quantity: 20, weightKg: 0.04 }), gear('b', { weightKg: 2.5 })]))).toBe(3.3)
  })

  test('não deixa sobra de ponto flutuante', () => {
    expect(totalWeightKg(carrying([gear('a', { weightKg: 0.1 }), gear('b', { weightKg: 0.2 })]))).toBe(0.3)
  })

  test('100 moedas pesam 1 kg, quando as moedas contam', () => {
    const sheet = carrying([], { gp: 60, cp: 40 })
    expect(totalWeightKg(sheet)).toBe(1)
    sheet.inventory.countCoins = false
    expect(totalWeightKg(sheet)).toBe(0)
  })
})

describe('capacidade de carga', () => {
  test('é Força vezes 7,5 kg', () => {
    expect(carryingCapacity(zumber())).toMatchObject({ value: 60, parts: [{ key: 'strength', value: 60 }] })
  })

  test('usa a Força em uso', () => {
    const sheet = zumber()
    sheet.abilities.str.override = 11
    expect(carryingCapacity(sheet).value).toBe(82.5)
  })

  test('aceita valor manual, inclusive zero', () => {
    const sheet = zumber()
    sheet.inventory.capacityOverride = 0
    expect(carryingCapacity(sheet)).toMatchObject({ calculated: 60, value: 0, overridden: true })
  })
})

describe('estado da carga', () => {
  test.each([
    [0, 60, 'ok'],
    [47.9, 60, 'ok'],
    [48, 60, 'near'],
    [60, 60, 'near'],
    [60.1, 60, 'over'],
    [30, 37.5, 'near'],
    [0, 0, 'ok'],
    [1, 0, 'over'],
  ])('%d kg de %d kg: %s', (weight, capacity, status) => {
    expect(loadStatus(weight, capacity)).toBe(status)
  })
})

describe('equipar', () => {
  const equipped = (items: Item[]) => items.filter((item) => item.equipped).map((item) => item.id)

  test('equipar outra armadura tira a anterior', () => {
    expect(equipped(setEquipped([armor('couro', true), armor('malha', false)], 'malha', true))).toEqual(['malha'])
  })

  test('equipar outro escudo tira o anterior, sem mexer na armadura', () => {
    const items = [armor('couro', true), shield('a', true), shield('b', false)]
    expect(equipped(setEquipped(items, 'b', true))).toEqual(['couro', 'b'])
  })

  test('armas podem ficar equipadas juntas', () => {
    expect(equipped(setEquipped([weapon('adaga', true), weapon('besta', false)], 'besta', true))).toEqual(['adaga', 'besta'])
  })

  test('desequipa só o item pedido', () => {
    expect(equipped(setEquipped([armor('couro', true), shield('a', true)], 'couro', false))).toEqual(['a'])
  })

  test('não altera a lista recebida', () => {
    const items = [armor('couro', true), armor('malha', false)]
    const copy = structuredClone(items)
    setEquipped(items, 'malha', true)
    expect(items).toEqual(copy)
  })

  test('item que não existe não muda nada', () => {
    const items = [armor('couro', true)]
    expect(setEquipped(items, 'nao-existe', true)).toEqual(items)
  })
})

describe('sintonização', () => {
  const attuned = (count: number) =>
    carrying(Array.from({ length: count }, (_, i) => gear(`a${i}`, { requiresAttunement: true, attuned: true })))

  test('conta os itens sintonizados', () => {
    const sheet = carrying([gear('a', { requiresAttunement: true, attuned: true }), gear('b', { requiresAttunement: true }), gear('c')])
    expect(attunement(sheet)).toEqual({ count: 1, max: 3, over: false })
  })

  test('o limite é 3, e passar dele só avisa', () => {
    expect(attunement(attuned(3))).toEqual({ count: 3, max: 3, over: false })
    expect(attunement(attuned(4))).toEqual({ count: 4, max: 3, over: true })
  })
})

describe('totais da linha', () => {
  test('multiplica peso e valor pela quantidade', () => {
    const item = gear('a', { quantity: 20, weightKg: 0.04, value: { amount: 0.5, coin: 'sp' } })
    expect(itemTotals(item)).toEqual({ weightKg: 0.8, value: { amount: 10, coin: 'sp' } })
  })

  test('não deixa sobra de ponto flutuante', () => {
    expect(itemTotals(gear('a', { quantity: 3, weightKg: 0.1, value: { amount: 0.1, coin: 'gp' } }))).toEqual({
      weightKg: 0.3,
      value: { amount: 0.3, coin: 'gp' },
    })
  })

  test('quantidade zero não pesa nem vale', () => {
    expect(itemTotals(gear('a', { quantity: 0, weightKg: 5, value: { amount: 9, coin: 'gp' } }))).toEqual({
      weightKg: 0,
      value: { amount: 0, coin: 'gp' },
    })
  })
})

describe('filtro da lista', () => {
  const items = [weapon('adaga', true), armor('couro', false), shield('escudo', true), gear('corda')]
  const ids = (filter: Parameters<typeof matchesFilter>[1]) => items.filter((item) => matchesFilter(item, filter)).map((item) => item.id)

  test.each([
    ['all', ['adaga', 'couro', 'escudo', 'corda']],
    ['equipped', ['adaga', 'escudo']],
    ['weapon', ['adaga']],
    ['protection', ['couro', 'escudo']],
    ['consumable', []],
  ] as const)('%s', (filter, expected) => {
    expect(ids(filter)).toEqual(expected)
  })
})

describe('quem sai ao equipar', () => {
  test('equipar uma armadura tira a equipada, e só ela', () => {
    const items = [armor('couro', true), shield('escudo', true), armor('malha', false)]
    expect(displacedBy(items, 'malha').map((item) => item.id)).toEqual(['couro'])
  })

  test('sem ninguém no lugar, arma, item já equipado ou id inexistente não tiram nada', () => {
    const items = [armor('couro', true), weapon('adaga', false), weapon('besta', true)]
    expect(displacedBy(items, 'adaga')).toEqual([])
    expect(displacedBy(items, 'couro')).toEqual([])
    expect(displacedBy(items, 'nao-existe')).toEqual([])
  })
})
