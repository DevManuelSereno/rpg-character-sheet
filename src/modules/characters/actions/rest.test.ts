import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { ClassEntry } from '../schema/identity'
import { parseSheet, type CharacterSheet } from '../schema/sheet'
import { longRest, shortRest, spendSlot, spendUse } from './rest'

/** o Zumber com tudo gasto */
function spent(): CharacterSheet {
  const sheet = zumber()
  sheet.combat.hp = { current: 3, max: 24, temp: 5 }
  sheet.combat.deathSaves = { successes: 1, failures: 1 }
  sheet.resources = [
    { id: 'short', name: 'Curto', total: 3, used: 2, recover: 'short' },
    { id: 'long', name: 'Longo', total: 1, used: 1, recover: 'long' },
    { id: 'manual', name: 'À mão', total: 2, used: 1, recover: 'manual' },
  ]
  sheet.spellcasting.slots['1'] = { total: 4, used: 3 }
  sheet.spellcasting.slots['2'] = { total: 2, used: 2 }
  sheet.spellcasting.pact = { level: 1, total: 2, used: 2 }
  sheet.identity.classes[0]!.hitDiceUsed = 3
  return sheet
}
const used = (sheet: CharacterSheet) => sheet.resources.map((resource) => resource.used)
const slotsUsed = (sheet: CharacterSheet) => [sheet.spellcasting.slots['1'].used, sheet.spellcasting.slots['2'].used]

/** o Zumber com as classes pedidas, no formato [regras, nível, dados gastos] */
function withClasses(...classes: [ClassEntry['rules'], number, number][]): CharacterSheet {
  const sheet = spent()
  sheet.identity.classes = classes.map(([rules, level, hitDiceUsed], i) => ({
    ...zumber().identity.classes[0]!, id: `c${i}`, rules, level, hitDiceUsed,
  }))
  return sheet
}
const diceUsed = (sheet: CharacterSheet) => sheet.identity.classes.map((entry) => entry.hitDiceUsed)

describe('descanso curto', () => {
  test('recupera os recursos de descanso curto e o pacto', () => {
    const sheet = shortRest(spent())
    expect(used(sheet)).toEqual([0, 1, 1])
    expect(sheet.spellcasting.pact?.used).toBe(0)
  })

  test('não mexe em pontos de vida, espaços de magia nem dados de vida', () => {
    const sheet = shortRest(spent())
    expect(sheet.combat).toEqual(spent().combat)
    expect(slotsUsed(sheet)).toEqual([3, 2])
    expect(diceUsed(sheet)).toEqual([3])
  })

  test('funciona sem magia de pacto', () => {
    const sheet = spent()
    sheet.spellcasting.pact = null
    expect(shortRest(sheet).spellcasting.pact).toBeNull()
  })
})

describe('descanso longo', () => {
  test('enche os pontos de vida, tira os temporários e zera as salvaguardas', () => {
    const sheet = longRest(spent())
    expect(sheet.combat.hp).toEqual({ current: 24, max: 24, temp: 0 })
    expect(sheet.combat.deathSaves).toEqual({ successes: 0, failures: 0 })
  })

  test('recupera recursos curtos e longos, espaços e pacto; o que é à mão fica', () => {
    const sheet = longRest(spent())
    expect(used(sheet)).toEqual([0, 0, 1])
    expect(slotsUsed(sheet)).toEqual([0, 0])
    expect(sheet.spellcasting.pact?.used).toBe(0)
  })

  test.each([[3, 2], [1, 0], [0, 0]])('reduz a exaustão de %i para %i', (before, after) => {
    const sheet = spent()
    sheet.traits.exhaustion = before
    expect(longRest(sheet).traits.exhaustion).toBe(after)
  })

  test('o descanso curto não reduz a exaustão', () => {
    const sheet = spent()
    sheet.traits.exhaustion = 3
    expect(shortRest(sheet).traits.exhaustion).toBe(3)
  })

  test('funciona mesmo com zero pontos de vida: nada bloqueia', () => {
    const sheet = spent()
    sheet.combat.hp.current = 0
    expect(longRest(sheet).combat.hp.current).toBe(24)
  })

  test('sem PV máximo definido, não mexe nos pontos de vida atuais', () => {
    const sheet = spent()
    sheet.combat.hp = { current: 7, max: 0, temp: 0 }
    expect(longRest(sheet).combat.hp.current).toBe(7)
  })
})

describe('dados de vida no descanso longo', () => {
  test.each(['2024', 'custom'] as const)('nas regras %s voltam todos', (rules) => {
    expect(diceUsed(longRest(withClasses([rules, 3, 3])))).toEqual([0])
  })

  test.each([
    [3, 3, 2],
    [8, 8, 4],
    [1, 1, 0],
    [8, 1, 0],
  ])('em 2014, nível %i com %i gastos fica com %i: metade do total, mínimo 1', (level, spentDice, left) => {
    expect(diceUsed(longRest(withClasses(['2014', level, spentDice])))).toEqual([left])
  })

  test('em 2014, a metade vale para o total das classes, na ordem da identidade', () => {
    expect(diceUsed(longRest(withClasses(['2014', 1, 1], ['2014', 1, 1])))).toEqual([0, 1])
    expect(diceUsed(longRest(withClasses(['2014', 3, 1], ['2014', 3, 3])))).toEqual([0, 1])
  })

  test('classes de 2024 não gastam a cota das de 2014', () => {
    expect(diceUsed(longRest(withClasses(['2024', 5, 5], ['2014', 4, 4])))).toEqual([0, 2])
  })

  test('usa o total manual', () => {
    const sheet = withClasses(['2014', 2, 6])
    sheet.identity.classes[0]!.hitDiceTotal = 6
    expect(diceUsed(longRest(sheet))).toEqual([3])
  })

  test('gasto acima do total é aparado antes de recuperar', () => {
    expect(diceUsed(longRest(withClasses(['2014', 2, 9])))).toEqual([1])
  })
})

describe('usar um recurso', () => {
  const resource = (sheet: CharacterSheet) => sheet.resources[0]!.used

  test('gasta e recupera um por vez', () => {
    expect(resource(spendUse(spent(), 'short', 1))).toBe(3)
    expect(resource(spendUse(spent(), 'short', -1))).toBe(1)
  })

  test('não passa do total nem fica negativo', () => {
    const full = spendUse(spent(), 'short', 1)
    expect(spendUse(full, 'short', 1)).toEqual(full)
    const rested = longRest(spent())
    expect(spendUse(rested, 'short', -1)).toEqual(rested)
  })

  test('com gasto acima do total, recuperar devolve um uso de verdade', () => {
    const sheet = spent()
    sheet.resources[0]!.used = 9
    expect(resource(spendUse(sheet, 'short', -1))).toBe(2)
    expect(resource(spendUse(sheet, 'short', 1))).toBe(3)
  })

  test('recurso que não existe não muda nada', () => {
    expect(spendUse(spent(), 'nao-existe', 1)).toEqual(spent())
  })
})

describe('usar um espaço de magia', () => {
  test('gasta e recupera no círculo pedido', () => {
    expect(slotsUsed(spendSlot(spent(), 1, 1))).toEqual([4, 2])
    expect(slotsUsed(spendSlot(spent(), 2, -1))).toEqual([3, 1])
  })

  test('não passa do total', () => {
    expect(slotsUsed(spendSlot(spent(), 2, 1))).toEqual([3, 2])
  })

  test('com gasto acima do total, recuperar devolve um espaço de verdade', () => {
    const sheet = spent()
    sheet.spellcasting.slots['1'].used = 9
    expect(spendSlot(sheet, 1, -1).spellcasting.slots['1'].used).toBe(3)
  })

  test('vale para o pacto', () => {
    expect(spendSlot(spent(), 'pact', -1).spellcasting.pact?.used).toBe(1)
  })

  test('sem pacto, ou em círculo que não existe, não muda nada', () => {
    const sheet = spent()
    sheet.spellcasting.pact = null
    expect(spendSlot(sheet, 'pact', 1)).toEqual(sheet)
    expect(spendSlot(sheet, 10, 1)).toEqual(sheet)
  })
})

describe('as ações devolvem fichas válidas', () => {
  test.each([
    ['descanso curto', shortRest],
    ['descanso longo', longRest],
    ['recurso', (s: CharacterSheet) => spendUse(s, 'short', -1)],
    ['espaço', (s: CharacterSheet) => spendSlot(s, 1, 1)],
    ['pacto', (s: CharacterSheet) => spendSlot(s, 'pact', -1)],
  ])('%s', (_name, action) => {
    expect(parseSheet(action(spent())).ok).toBe(true)
  })
})

describe('imutabilidade', () => {
  test('nenhuma ação altera a ficha recebida', () => {
    const sheet = spent()
    shortRest(sheet)
    longRest(sheet)
    spendUse(sheet, 'short', -1)
    spendSlot(sheet, 1, -1)
    spendSlot(sheet, 'pact', -1)
    expect(sheet).toEqual(spent())
  })
})
