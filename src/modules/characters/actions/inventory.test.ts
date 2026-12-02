import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import {
  changeItemType, endAttunement, equipItem, newItem, normalizeItem, removeItem, saveItem, setCoin, setItemQuantity,
  setOtherPossessions, updateCapacity,
} from './inventory'

const named = (id: string, name: string, type: Parameters<typeof newItem>[1] = 'gear') => ({
  ...newItem(id, type, '2024'),
  name,
})

describe('item novo', () => {
  test('nasce sem nome, com o tipo e a edição pedidos', () => {
    expect(newItem('i1', 'weapon', '2014')).toMatchObject({
      id: 'i1', name: '', type: 'weapon', quantity: 1, equipped: false, meta: { rules: '2014', origin: null },
    })
  })

  test.each(['weapon', 'armor', 'shield', 'gear', 'consumable', 'tool'] as const)('o tipo %s é um item válido da ficha', (type) => {
    const sheet = zumber()
    sheet.inventory.items = [named('i1', 'Teste', type)]
    expect(saveItem(sheet, named('i1', 'Teste', type)).inventory.items).toHaveLength(1)
  })
})

describe('salvar e remover', () => {
  test('item novo entra no fim e o existente é trocado no lugar', () => {
    const sheet = zumber()
    const count = sheet.inventory.items.length
    const added = saveItem(sheet, named('novo', 'Corda'))
    expect(added.inventory.items).toHaveLength(count + 1)
    expect(added.inventory.items.at(-1)?.id).toBe('novo')

    const renamed = saveItem(added, { ...named('novo', 'Corda de seda') })
    expect(renamed.inventory.items).toHaveLength(count + 1)
    expect(renamed.inventory.items.at(-1)?.name).toBe('Corda de seda')
  })

  test('remover tira só o item pedido', () => {
    const sheet = saveItem(zumber(), named('novo', 'Corda'))
    expect(removeItem(sheet, 'novo').inventory.items.map((item) => item.id)).toEqual(
      zumber().inventory.items.map((item) => item.id),
    )
  })

  test('não altera a ficha recebida', () => {
    const sheet = saveItem(zumber(), named('novo', 'Corda'))
    const copy = structuredClone(sheet)
    saveItem(sheet, named('outro', 'Tocha'))
    removeItem(sheet, 'novo')
    expect(sheet).toEqual(copy)
  })

  test('salvar já normaliza a sintonização', () => {
    const item = { ...named('novo', 'Anel'), requiresAttunement: false, attuned: true }
    expect(saveItem(zumber(), item).inventory.items.at(-1)).toMatchObject({ attuned: false })
  })
})

describe('sintonização', () => {
  test('sem pedir sintonização, não fica sintonizado', () => {
    expect(normalizeItem({ ...named('a', 'Anel'), requiresAttunement: false, attuned: true }).attuned).toBe(false)
  })

  test('pedindo sintonização, o estado é mantido', () => {
    const item = { ...named('a', 'Anel'), requiresAttunement: true, attuned: true }
    expect(normalizeItem(item)).toEqual(item)
  })
})

describe('trocar o tipo', () => {
  const sword = () => ({
    ...newItem('i1', 'weapon', '2014'),
    name: 'Espada', quantity: 2, weightKg: 1.5, value: { amount: 15, coin: 'gp' as const },
    description: 'Afiada', requiresAttunement: true, attuned: true, equipped: true,
    damage: '1d8', properties: 'versátil',
  })

  test('mantém o que é comum e descarta só o campo do tipo antigo', () => {
    const changed = changeItemType(sword(), 'gear')

    expect(changed).toEqual({
      id: 'i1', name: 'Espada', type: 'gear', quantity: 2, weightKg: 1.5, value: { amount: 15, coin: 'gp' },
      description: 'Afiada', requiresAttunement: true, attuned: true, equipped: true,
      meta: { rules: '2014', origin: null },
    })
  })

  test('o campo do tipo novo nasce com o padrão', () => {
    expect(changeItemType(sword(), 'armor')).toMatchObject({ type: 'armor', category: 'light', baseAc: 10 })
    expect(changeItemType(sword(), 'shield')).toMatchObject({ type: 'shield', acBonus: 2 })
  })

  test('o mesmo tipo devolve o item como está', () => {
    expect(changeItemType(sword(), 'weapon')).toEqual(sword())
  })

  test('sair ou entrar em armadura e escudo deixa o item desequipado', () => {
    const armor = { ...newItem('a', 'armor', '2024'), name: 'Couraça', equipped: true }
    expect(changeItemType(armor, 'gear').equipped).toBe(false)
    expect(changeItemType(sword(), 'shield').equipped).toBe(false)
  })

  test('troca entre tipos sem exclusividade mantém o equipado', () => {
    expect(changeItemType(sword(), 'tool').equipped).toBe(true)
  })
})

describe('mexer no inventário', () => {
  test('moeda, quantidade e outras posses', () => {
    const sheet = saveItem(zumber(), { ...named('c', 'Corda'), quantity: 1 })
    expect(setCoin(sheet, 'gp', 12).inventory.coins.gp).toBe(12)
    expect(setItemQuantity(sheet, 'c', 4).inventory.items.find((item) => item.id === 'c')?.quantity).toBe(4)
    expect(setOtherPossessions(sheet, 'Uma dívida').inventory.otherPossessions).toBe('Uma dívida')
  })

  test('equipar outra armadura tira a anterior; encerrar a sintonização só desmarca', () => {
    let sheet = saveItem(zumber(), { ...newItem('a', 'armor', '2024'), name: 'Couro', equipped: true })
    sheet = saveItem(sheet, { ...newItem('b', 'armor', '2024'), name: 'Malha' })
    sheet = equipItem(sheet, 'b', true)
    expect(sheet.inventory.items.filter((item) => item.equipped).map((item) => item.id)).toEqual(['b'])

    sheet = saveItem(sheet, { ...named('r', 'Anel'), requiresAttunement: true, attuned: true })
    expect(endAttunement(sheet, 'r').inventory.items.find((item) => item.id === 'r')).toMatchObject({
      attuned: false, requiresAttunement: true,
    })
  })

  test('salvar uma armadura equipada tira a que estava equipada', () => {
    let sheet = saveItem(zumber(), { ...newItem('a', 'armor', '2024'), name: 'Couro', equipped: true })
    sheet = saveItem(sheet, { ...newItem('b', 'armor', '2024'), name: 'Malha', equipped: true })
    expect(sheet.inventory.items.filter((item) => item.equipped).map((item) => item.id)).toEqual(['b'])
  })

  test('a capacidade e a soma das moedas', () => {
    expect(updateCapacity(zumber(), { capacityOverride: 30, countCoins: false }).inventory).toMatchObject({
      capacityOverride: 30, countCoins: false,
    })
  })
})
