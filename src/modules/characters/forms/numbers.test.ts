import { expect, test } from 'vitest'
import { parseAmount, parseInteger } from './numbers'

test('lê inteiros com sinal, inclusive o menos tipográfico', () => {
  expect(['+3', '-1', '−1', ' 2 ', '0'].map(parseInteger)).toEqual([3, -1, -1, 2, 0])
})

test.each(['', ' ', '1,5', '1.5', 'dez', '1 2', '--1', '99999999999999999999'])('%j não é um inteiro', (text) => {
  expect(parseInteger(text)).toBeNull()
})

test('uma quantidade é um inteiro a partir de zero', () => {
  expect(['5', '0', '+2', '-1', '−3', '', 'x'].map(parseAmount)).toEqual([5, 0, 2, null, null, null, null])
})
