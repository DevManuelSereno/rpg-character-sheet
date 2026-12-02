import { describe, expect, test } from 'vitest'
import { newItem } from '../actions/inventory'
import { capacityToForm, itemToForm, parseItemForm, readCapacity, readItemValue, readItemWeight } from './item'

describe('valor do item', () => {
  test.each([
    ['15', 15],
    ['2,5', 2.5],
    ['2.5', 2.5],
    ['0,05', 0.05],
    ['  7 ', 7],
    ['', 0],
  ])('"%s" vira %d', (text, value) => {
    expect(readItemValue(text)).toBe(value)
  })

  test.each(['x', '-1', '1,234', '1.000', '2 gp'])('"%s" não é um valor', (text) => {
    expect(readItemValue(text)).toBeNull()
  })
})

describe('peso do item', () => {
  test('usa a unidade da ficha quando o texto não traz uma', () => {
    expect(readItemWeight('2,5', 'kg')).toBe(2.5)
    expect(readItemWeight('4', 'lb')).toBe(2)
  })

  test('a unidade escrita vale por cima, e vazio é zero', () => {
    expect(readItemWeight('4 lb', 'kg')).toBe(2)
    expect(readItemWeight('', 'kg')).toBe(0)
  })

  test('o que não é peso é nulo', () => {
    expect(readItemWeight('pesado', 'kg')).toBeNull()
    expect(readItemWeight('-1', 'kg')).toBeNull()
  })
})

describe('formulário do item', () => {
  const sword = () => ({ ...newItem('i1', 'weapon', '2024'), name: 'Espada', weightKg: 1.5, value: { amount: 15, coin: 'gp' as const } })

  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseItemForm(itemToForm(sword(), 'kg'), sword(), 'kg')).toEqual({ ok: true, value: sword() })
  })

  test('peso com arredondamento na tela não é relido se o texto não mudou', () => {
    const base = { ...sword(), weightKg: 0.333 }
    expect(parseItemForm(itemToForm(base, 'kg'), base, 'kg')).toMatchObject({ ok: true, value: { weightKg: 0.333 } })
  })

  test('lê peso e valor digitados, e troca o tipo', () => {
    const form = { ...itemToForm(sword(), 'kg'), type: 'armor' as const, weight: '10 lb', value: '2,5', baseAc: '14', category: 'medium' as const }
    expect(parseItemForm(form, sword(), 'kg')).toMatchObject({
      ok: true,
      value: { type: 'armor', weightKg: 5, value: { amount: 2.5 }, baseAc: 14, category: 'medium' },
    })
  })

  test('tipo que não se equipa nunca fica equipado, e sem sintonização não fica sintonizado', () => {
    const form = { ...itemToForm(sword(), 'kg'), type: 'gear' as const, equipped: true, requiresAttunement: false, attuned: true }
    expect(parseItemForm(form, sword(), 'kg')).toMatchObject({ ok: true, value: { equipped: false, attuned: false } })
  })

  test('aponta o que está errado, na ordem da tela', () => {
    const form = { ...itemToForm(sword(), 'kg'), name: ' ', quantity: 'x', weight: 'pesado', value: '-1', type: 'armor' as const, baseAc: 'y' }
    const result = parseItemForm(form, sword(), 'kg')
    expect(Object.keys(result.ok ? {} : result.errors)).toEqual(['name', 'quantity', 'weight', 'value', 'baseAc'])
  })
})

describe('capacidade', () => {
  test('sem capacidade própria vale a da Força', () => {
    expect(readCapacity(capacityToForm(null, 60, true, 'kg'), 'kg', null)).toEqual({ capacityOverride: null })
  })

  test('o texto sem mudança não relê a capacidade salva', () => {
    const form = capacityToForm(65.165, 60, false, 'kg')
    expect(readCapacity(form, 'kg', 65.165)).toEqual({ capacityOverride: 65.165 })
    expect(readCapacity({ ...form, text: '70 kg' }, 'kg', 65.165)).toEqual({ capacityOverride: 70 })
  })

  test('lê a própria, em kg, e recusa zero e texto', () => {
    expect(readCapacity({ custom: true, text: '100 lb', countCoins: true }, 'kg', null)).toEqual({ capacityOverride: 50 })
    expect(readCapacity({ custom: true, text: '0', countCoins: true }, 'kg', null)).toHaveProperty('error')
    expect(readCapacity({ custom: true, text: 'muito', countCoins: true }, 'kg', null)).toHaveProperty('error')
  })
})
