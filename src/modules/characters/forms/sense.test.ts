import { describe, expect, test } from 'vitest'
import { parsePassive, parseSense } from './sense'

describe('sentido num campo só', () => {
  test.each([
    ['Visão no escuro 18 m', 'm', 'Visão no escuro', 18],
    ['  Visão no escuro 60ft ', 'm', 'Visão no escuro', 18],
    ['Percepção às cegas 3 qd', 'm', 'Percepção às cegas', 4.5],
    ['Sentido sísmico 30', 'ft', 'Sentido sísmico', 9],
    ['Visão no escuro 1,5 m', 'ft', 'Visão no escuro', 1.5],
    ['Faro', 'm', 'Faro', null],
  ] as const)('%j em %s', (text, unit, name, rangeM) => {
    expect(parseSense(text, unit)).toEqual({ ok: true, value: { name, rangeM } })
  })

  test.each(['', '   ', '18 m', '60', 'Faro -3 m'])('recusa %j', (text) => {
    expect(parseSense(text, 'm')).toMatchObject({ ok: false, errors: { sense: expect.any(String) } })
  })
})

describe('passiva manual', () => {
  test('vazia usa o cálculo', () => {
    expect(['', '  ', '0', '17'].map((text) => parsePassive(text))).toEqual(
      [null, null, 0, 17].map((value) => ({ ok: true, value })),
    )
  })

  test.each(['-1', 'x', '1,5', '1000'])('recusa %j', (text) => {
    expect(parsePassive(text)).toMatchObject({ ok: false, errors: { passive: expect.any(String) } })
  })
})
