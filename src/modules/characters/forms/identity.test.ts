import { describe, expect, test } from 'vitest'
import { saveIdentity } from '../actions/adjustments'
import { demoSheet } from '../fixtures/demo'
import type { Identity } from '../schema/identity'
import { parseSheet } from '../schema/sheet'
import { identityToForm, newClassForm, parseIdentityForm, type IdentityForm } from './identity'

const identity = (): Identity => demoSheet().identity
const form = () => identityToForm(identity())
const newId = () => 'id-novo'
const parse = (change: Partial<IdentityForm>, base = identity()) =>
  parseIdentityForm({ ...identityToForm(base), ...change }, base, newId)
const value = (change: Partial<IdentityForm>, base = identity()) => {
  const result = parse(change, base)
  if (!result.ok) throw new Error(JSON.stringify(result.errors))
  return result.value
}

describe('formulário de identidade', () => {
  test('abrir e salvar sem mexer não muda nada, com XP vazio ou preenchido', () => {
    const noXp = { ...identity(), xp: null, xpNext: null }

    for (const base of [identity(), noXp]) {
      expect(parseIdentityForm(identityToForm(base), base, newId)).toEqual({ ok: true, value: base })
    }
  })

  test('aceita classe sem nome', () => {
    expect(value({ classes: [{ ...form().classes[0]!, name: '' }] }).classes[0]!.name).toBe('')
  })

  test('exige o nome do personagem', () => {
    expect(parse({ name: ' ' })).toMatchObject({ ok: false, errors: { name: expect.any(String) } })
  })

  test.each(['0', '21', '', 'x'])('recusa o nível %j', (level) => {
    const result = parse({ classes: [{ ...form().classes[0]!, level }] })

    expect(result).toMatchObject({ ok: false, errors: { 'classes.0.level': expect.any(String) } })
  })

  test.each([['xp'], ['xpNext']] as const)('recusa %s que não é um número a partir de zero', (field) => {
    expect(parse({ [field]: '-1' })).toMatchObject({ ok: false, errors: { [field]: expect.any(String) } })
  })

  test('guarda o XP do próximo nível, e vazio é sem valor', () => {
    expect(value({ xp: '300', xpNext: '900' })).toMatchObject({ xp: 300, xpNext: 900 })
    expect(value({ xp: '', xpNext: ' ' })).toMatchObject({ xp: null, xpNext: null })
  })

  test('mantém o id, o dado de vida e a conjuração de uma classe existente', () => {
    const base = identity()
    base.classes[0]!.casting = { ability: 'int', dcOverride: 15, attackOverride: 7, maxPrepared: 6 }
    base.classes[0]!.hitDiceUsed = 2

    const changed = value({ classes: [{ ...identityToForm(base).classes[0]!, level: '4', casting: 'wis' }] }, base)

    expect(changed.classes[0]).toEqual({
      ...base.classes[0],
      level: 4,
      casting: { ability: 'wis', dcOverride: 15, attackOverride: 7, maxPrepared: 6 },
    })
  })

  test('"não conjura" tira a conjuração', () => {
    expect(value({ classes: [{ ...form().classes[0]!, casting: '' }] }).classes[0]!.casting).toBeNull()
  })

  test('uma classe nova ganha um id e começa com d8 e sem dados gastos', () => {
    const added = { ...newClassForm('rascunho', '2014'), name: 'Guerreiro', casting: 'str' as const }

    const classes = value({ classes: [form().classes[0]!, added] }).classes

    expect(classes[0]!.id).toBe('zumber-1')
    expect(classes[1]).toEqual({
      id: 'id-novo', name: 'Guerreiro', subclass: '', level: 1, rules: '2014', hitDie: 8,
      hitDiceTotal: null, hitDiceUsed: 0,
      casting: { ability: 'str', dcOverride: null, attackOverride: null, maxPrepared: null },
    })
  })

  test('remover uma classe e salvar mantém a ficha válida', () => {
    const two = value({ classes: [form().classes[0]!, newClassForm('rascunho', '2024')] })
    const one = value({ classes: [identityToForm(two).classes[1]!] }, two)

    const sheet = saveIdentity(demoSheet(), one)

    expect(sheet.identity.classes.map((entry) => entry.id)).toEqual(['id-novo'])
    expect(parseSheet(sheet).ok).toBe(true)
  })
})
