import { describe, expect, test } from 'vitest'
import {
  formatDistance,
  formatModifier,
  formatRange,
  formatWeight,
  fromMeters,
  parseDistance,
  parseRange,
  parseWeight,
  toMeters,
} from './units'

const distance = (meters: number, longMeters: number | null = null) => ({ type: 'distance' as const, meters, longMeters })

describe('modificador por extenso', () => {
  test('sempre leva sinal, com o menos verdadeiro', () => {
    expect([2, 0, -1].map(formatModifier)).toEqual(['+2', '+0', '−1'])
  })
})

describe('conversão de distância', () => {
  test('1,5 m são 5 pés ou 1 quadrado', () => {
    expect([toMeters(30, 'ft'), toMeters(4, 'sq'), toMeters(18, 'm')]).toEqual([9, 6, 18])
    expect([fromMeters(36, 'ft'), fromMeters(6, 'sq'), fromMeters(18, 'm')]).toEqual([120, 4, 18])
  })

  test('não deixa sobra de ponto flutuante', () => {
    expect([toMeters(1, 'ft'), fromMeters(0.3, 'ft')]).toEqual([0.3, 1])
  })
})

describe('leitura de alcance', () => {
  test.each([
    ['1,5 m', 'm', distance(1.5)],
    ['1.5m', 'm', distance(1.5)],
    ['30 ft', 'm', distance(9)],
    ['20/60 FT', 'm', distance(6, 18)],
    ['24 / 96', 'm', distance(24, 96)],
    ['30 ft/120', 'm', distance(9, 36)],
    ['6', 'sq', distance(9)],
    ['4 qd', 'm', distance(6)],
    [' 18 m ', 'ft', distance(18)],
  ] as const)('%j (padrão %s)', (input, unit, expected) => {
    expect(parseRange(input, unit)).toEqual(expected)
  })

  test.each(['Toque', 'Pessoal', '1 milha', '1.000 m', '-3 m', '18 m de raio'])('mantém %j como texto', (input) => {
    expect(parseRange(input, 'm')).toEqual({ type: 'text', text: input })
  })

  test('vazio é sem alcance', () => {
    expect(parseRange('', 'm')).toBeNull()
    expect(parseRange('   ', 'm')).toBeNull()
  })
})

describe('alcance por extenso', () => {
  test.each([
    [distance(18), 'm', '18 m'],
    [distance(24, 96), 'm', '24/96 m'],
    [distance(1.5), 'm', '1,5 m'],
    [distance(6), 'sq', '4 qd'],
    [distance(36), 'ft', '120 ft'],
    [distance(1500), 'm', '1500 m'],
    [{ type: 'text', text: 'Toque' }, 'ft', 'Toque'],
    [null, 'm', '—'],
  ] as const)('%j em %s é %s', (range, unit, expected) => {
    expect(formatRange(range, unit)).toBe(expected)
  })

  test('valores exatos escritos pela ficha são lidos de volta iguais', () => {
    const range = distance(1500, 3000)
    expect(parseRange(formatRange(range, 'm'), 'm')).toEqual(range)
  })
})

describe('distância avulsa', () => {
  test.each([
    ['9 m', 'm', 9],
    ['30 ft', 'm', 9],
    ['6', 'sq', 9],
    ['0', 'm', 0],
    ['+1,5', 'm', 1.5],
    ['-5 ft', 'm', -1.5],
    ['−1,5 m', 'ft', -1.5],
  ] as const)('lê %j (padrão %s)', (input, unit, meters) => {
    expect(parseDistance(input, unit)).toBe(meters)
  })

  test.each(['', 'longe', '24/96 m', '1.000 m', '--3 m'])('não entende %j', (input) => {
    expect(parseDistance(input, 'm')).toBeNull()
  })

  test('escreve na unidade escolhida, com o menos verdadeiro', () => {
    expect([formatDistance(9, 'm'), formatDistance(9, 'ft'), formatDistance(-1.5, 'sq')]).toEqual(['9 m', '30 ft', '−1 qd'])
  })

  test('um valor exato escrito pela ficha é lido de volta igual', () => {
    expect(parseDistance(formatDistance(-9, 'ft'), 'm')).toBe(-9)
  })
})

describe('peso', () => {
  test.each([
    ['5 lb', 'kg', 2.5],
    ['2,5', 'kg', 2.5],
    ['2.5 KG', 'lb', 2.5],
    ['5', 'lb', 2.5],
    ['0,04 kg', 'kg', 0.04],
    ['0', 'kg', 0],
  ] as const)('lê %j (padrão %s)', (input, unit, kg) => {
    expect(parseWeight(input, unit)).toBe(kg)
  })

  test.each(['pesado', '', '-1 kg', '1.000 kg', '2 t'])('não entende %j', (input) => {
    expect(parseWeight(input, 'kg')).toBeNull()
  })

  test('escreve na unidade escolhida', () => {
    expect([formatWeight(2.5, 'kg'), formatWeight(2.5, 'lb'), formatWeight(1500, 'kg')]).toEqual(['2,5 kg', '5 lb', '1500 kg'])
  })
})
