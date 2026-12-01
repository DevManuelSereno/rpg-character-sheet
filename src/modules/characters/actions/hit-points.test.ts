import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import { parseSheet, type CharacterSheet } from '../schema/sheet'
import { applyDamage, applyHealing, setHitDiceTotal, setMaxHp, setTemporaryHp } from './hit-points'

function withHp(current: number, max = 24, temp = 0): CharacterSheet {
  const sheet = zumber()
  sheet.combat.hp = { current, max, temp }
  return sheet
}
const dying = () => {
  const sheet = withHp(0)
  sheet.combat.deathSaves = { successes: 1, failures: 2 }
  return sheet
}

describe('dano', () => {
  test('tira primeiro dos pontos temporários', () => {
    expect(applyDamage(withHp(24, 24, 5), 8).combat.hp).toEqual({ current: 21, max: 24, temp: 0 })
    expect(applyDamage(withHp(24, 24, 5), 3).combat.hp).toEqual({ current: 24, max: 24, temp: 2 })
  })

  test('não deixa os pontos de vida abaixo de zero', () => {
    expect(applyDamage(zumber(), 999).combat.hp.current).toBe(0)
  })
})

describe('cura', () => {
  test('soma até o máximo, sem mexer nos temporários', () => {
    expect(applyHealing(withHp(10, 24, 3), 5).combat.hp).toEqual({ current: 15, max: 24, temp: 3 })
    expect(applyHealing(zumber(), 999).combat.hp.current).toBe(24)
  })

  test('não reduz pontos de vida que já estavam acima do máximo', () => {
    expect(applyHealing(withHp(30), 1).combat.hp.current).toBe(30)
  })

  test('sair de zero zera as salvaguardas contra a morte', () => {
    expect(applyHealing(dying(), 5).combat.deathSaves).toEqual({ successes: 0, failures: 0 })
  })

  test('cura zero não zera as salvaguardas', () => {
    expect(applyHealing(dying(), 0).combat.deathSaves).toEqual({ successes: 1, failures: 2 })
  })

  test('sem PV máximo definido não cura nem zera as salvaguardas', () => {
    const sheet = dying()
    sheet.combat.hp.max = 0
    expect(applyHealing(sheet, 5)).toEqual(sheet)
  })
})

describe('pontos temporários', () => {
  test('substituem o valor anterior, para mais ou para menos', () => {
    expect(setTemporaryHp(withHp(24, 24, 5), 8).combat.hp.temp).toBe(8)
    expect(setTemporaryHp(withHp(24, 24, 5), 2).combat.hp.temp).toBe(2)
  })
})

describe('PV máximo', () => {
  test('baixar o máximo apara o atual', () => {
    expect(setMaxHp(withHp(24), 20).combat.hp).toEqual({ current: 20, max: 20, temp: 0 })
  })

  test('subir o máximo não muda o atual', () => {
    expect(setMaxHp(withHp(10), 30).combat.hp).toEqual({ current: 10, max: 30, temp: 0 })
  })

  test('definir o máximo pela primeira vez enche o atual', () => {
    expect(setMaxHp(withHp(0, 0), 24).combat.hp).toEqual({ current: 24, max: 24, temp: 0 })
  })

  test('sem máximo mas com atual já digitado, o atual é respeitado', () => {
    expect(setMaxHp(withHp(7, 0), 24).combat.hp).toEqual({ current: 7, max: 24, temp: 0 })
  })

  test('quem está caído continua caído quando o máximo muda', () => {
    expect(setMaxHp(withHp(0, 24), 30).combat.hp.current).toBe(0)
  })

  test('tirar o máximo (zero) mantém o atual', () => {
    expect(setMaxHp(withHp(10), 0).combat.hp).toEqual({ current: 10, max: 0, temp: 0 })
  })
})

describe('total de dados de vida', () => {
  const entry = (sheet: CharacterSheet) => sheet.identity.classes[0]!

  test('igual ao nível não vira valor manual', () => {
    expect(entry(setHitDiceTotal(zumber(), 'zumber-1', 3)).hitDiceTotal).toBeNull()
  })

  test('diferente do nível é guardado como manual, e vazio volta ao nível', () => {
    const manual = setHitDiceTotal(zumber(), 'zumber-1', 5)
    expect(entry(manual).hitDiceTotal).toBe(5)
    expect(entry(setHitDiceTotal(manual, 'zumber-1', null)).hitDiceTotal).toBeNull()
  })

  test('classe que não existe não muda nada', () => {
    expect(setHitDiceTotal(zumber(), 'nao-existe', 5)).toEqual(zumber())
  })
})

describe('as ações devolvem fichas válidas', () => {
  test.each([
    ['dano', (s: CharacterSheet) => applyDamage(s, 1e20)],
    ['cura', (s: CharacterSheet) => applyHealing(s, 1e20)],
    ['temporários', (s: CharacterSheet) => setTemporaryHp(s, 1e20)],
    ['máximo', (s: CharacterSheet) => setMaxHp(s, 1e20)],
    ['dados de vida', (s: CharacterSheet) => setHitDiceTotal(s, 'zumber-1', 1e20)],
  ])('%s com número enorme', (_name, action) => {
    expect(parseSheet(action(dying())).ok).toBe(true)
  })
})

describe('quantidades estranhas', () => {
  const actions = [applyDamage, applyHealing]

  test.each([-3, Number.NaN, Number.POSITIVE_INFINITY])('%s conta como zero', (amount) => {
    for (const action of actions) expect(action(withHp(10), amount)).toEqual(withHp(10))
    expect(setTemporaryHp(withHp(10, 24, 4), amount).combat.hp.temp).toBe(0)
  })

  test('decimal é arredondado para baixo e a ficha continua válida', () => {
    const sheet = applyDamage(zumber(), 2.7)
    expect(sheet.combat.hp.current).toBe(22)
    expect(parseSheet(sheet).ok).toBe(true)
  })
})

describe('imutabilidade', () => {
  test('nenhuma ação altera a ficha recebida', () => {
    const sheet = dying()
    const copy = structuredClone(sheet)
    applyDamage(sheet, 3)
    applyHealing(sheet, 3)
    setTemporaryHp(sheet, 3)
    expect(sheet).toEqual(copy)
  })
})
