import { describe, expect, test } from 'vitest'
import { formatModifier } from './units'

describe('modificador por extenso', () => {
  test('sempre leva sinal, com o menos verdadeiro', () => {
    expect([2, 0, -1].map(formatModifier)).toEqual(['+2', '+0', '−1'])
  })
})
