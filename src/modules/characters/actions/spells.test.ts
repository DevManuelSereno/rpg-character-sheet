import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import { newSpell, normalizeSpell, removeSpell, saveSpell, setNotes, setPact, setPrepared, setSlotTotal, updateCasting } from './spells'

const named = (id: string, name: string, change: Partial<ReturnType<typeof newSpell>> = {}) => ({
  ...newSpell(id, '2024', 'zumber-1'),
  name,
  level: 1,
  ...change,
})

describe('magia nova', () => {
  test('nasce sem nome, da classe e da edição pedidas', () => {
    expect(newSpell('m1', '2014', 'zumber-1')).toMatchObject({
      id: 'm1', name: '', level: 1, classId: 'zumber-1', prepared: false, alwaysPrepared: false,
      resolution: 'none', range: null, meta: { rules: '2014', origin: null },
    })
  })

  test('uma magia de outra origem não tem classe', () => {
    expect(newSpell('m1', '2024', null).classId).toBeNull()
  })
})

describe('salvar e remover', () => {
  test('entra no fim, e a existente é trocada no lugar', () => {
    const sheet = zumber()
    const count = sheet.spellcasting.spells.length
    const added = saveSpell(sheet, named('novo', 'Mãos mágicas'))
    expect(added.spellcasting.spells).toHaveLength(count + 1)
    const renamed = saveSpell(added, named('novo', 'Mão do mago'))
    expect(renamed.spellcasting.spells).toHaveLength(count + 1)
    expect(renamed.spellcasting.spells.at(-1)?.name).toBe('Mão do mago')
  })

  test('remover tira só a magia pedida, sem alterar a ficha recebida', () => {
    const sheet = saveSpell(zumber(), named('novo', 'Mãos mágicas'))
    const copy = structuredClone(sheet)
    expect(removeSpell(sheet, 'novo').spellcasting.spells).toEqual(zumber().spellcasting.spells)
    expect(sheet).toEqual(copy)
  })

  test('salvar já normaliza', () => {
    const saved = saveSpell(zumber(), named('t', 'Raio de fogo', { level: 0, prepared: true, alwaysPrepared: true }))
    expect(saved.spellcasting.spells.at(-1)).toMatchObject({ prepared: false, alwaysPrepared: false })
  })
})

describe('preparar', () => {
  test('truque nunca fica preparado nem sempre preparado', () => {
    expect(normalizeSpell(named('t', 'Truque', { level: 0, prepared: true, alwaysPrepared: true }))).toMatchObject({
      prepared: false, alwaysPrepared: false,
    })
  })

  test('sempre preparada implica preparada', () => {
    expect(normalizeSpell(named('a', 'Escudo', { prepared: false, alwaysPrepared: true }))).toMatchObject({
      prepared: true, alwaysPrepared: true,
    })
  })

  test('marcar e desmarcar a preparada; truque e sempre preparada não mudam', () => {
    const sheet = [
      named('a', 'A'), named('b', 'B', { alwaysPrepared: true, prepared: true }), named('c', 'C', { level: 0 }),
    ].reduce(saveSpell, zumber())
    const prepared = (s: typeof sheet, id: string) => s.spellcasting.spells.find((spell) => spell.id === id)?.prepared

    expect(prepared(setPrepared(sheet, 'a', true), 'a')).toBe(true)
    expect(prepared(setPrepared(setPrepared(sheet, 'a', true), 'a', false), 'a')).toBe(false)
    expect(prepared(setPrepared(sheet, 'b', false), 'b')).toBe(true)
    expect(prepared(setPrepared(sheet, 'c', true), 'c')).toBe(false)
  })
})

describe('espaços', () => {
  test('mudar o total apara o gasto', () => {
    const sheet = zumber()
    sheet.spellcasting.slots['1'] = { total: 4, used: 3 }
    expect(setSlotTotal(sheet, 1, 2).spellcasting.slots['1']).toEqual({ total: 2, used: 2 })
    expect(setSlotTotal(sheet, 1, 6).spellcasting.slots['1']).toEqual({ total: 6, used: 3 })
  })

  test('círculo que não existe não muda nada', () => {
    const sheet = zumber()
    expect(setSlotTotal(sheet, 10, 2)).toEqual(sheet)
  })

  test('cria, muda e remove o pacto, aparando o gasto', () => {
    const created = setPact(zumber(), { level: 2, total: 2, used: 0 })
    expect(created.spellcasting.pact).toEqual({ level: 2, total: 2, used: 0 })
    expect(setPact({ ...created, spellcasting: { ...created.spellcasting, pact: { level: 2, total: 2, used: 2 } } }, { level: 3, total: 1, used: 2 }).spellcasting.pact).toEqual({ level: 3, total: 1, used: 1 })
    expect(setPact(created, null).spellcasting.pact).toBeNull()
  })
})

describe('conjuração da classe', () => {
  test('troca o limite e os valores manuais só da classe pedida', () => {
    const sheet = zumber()
    const casting = { ...sheet.identity.classes[0]!.casting!, maxPrepared: 5, dcOverride: 16 }
    const updated = updateCasting(sheet, 'zumber-1', casting)
    expect(updated.identity.classes[0]!.casting).toMatchObject({ maxPrepared: 5, dcOverride: 16 })
    expect(sheet.identity.classes[0]!.casting!.maxPrepared).not.toBe(5)
  })

  test('classe que não conjura não muda', () => {
    const sheet = zumber()
    expect(updateCasting(sheet, 'nao-existe', { ability: 'int', dcOverride: null, attackOverride: null, maxPrepared: null })).toEqual(sheet)
  })
})

describe('observações', () => {
  test('grava o texto das observações das magias', () => {
    expect(setNotes(zumber(), 'Regra da casa.').spellcasting.notes).toBe('Regra da casa.')
  })
})
