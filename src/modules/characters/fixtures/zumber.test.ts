import { describe, expect, test } from 'vitest'
import { attackRoll, damageText } from '../calc/combat'
import { formatRange } from '../calc/units'
import { parseSheet } from '../schema/sheet'
import { zumber } from './zumber'

describe('ficha de referência', () => {
  test('é uma ficha válida', () => {
    expect(parseSheet(zumber())).toEqual({ ok: true, sheet: zumber() })
  })

  test('traz os ataques com os números das amostras', () => {
    const sheet = zumber()
    expect(
      sheet.attacks.map((attack) => [
        attack.name,
        formatRange(attack.range, 'm'),
        attackRoll(sheet, attack).value,
        attack.damage.map((line) => damageText(sheet, attack, line)),
      ]),
    ).toEqual([
      ['Adaga', '1,5 m', 4, ['1d4+2']],
      ['Toque Arrepiante', '36 m', 6, ['1d8+4']],
    ])
  })
})
