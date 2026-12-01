import { describe, expect, test } from 'vitest'
import { newAttack } from '../actions/records'
import { attackRoll } from '../calc/combat'
import { zumber } from '../fixtures/zumber'
import type { Attack } from '../schema/combat'
import { attackToForm, parseAttackForm, previewAttack } from './attack'

const dagger = (): Attack => zumber().attacks[0]!
const oneMeter = (): Attack => ({ ...dagger(), range: { type: 'distance', meters: 1, longMeters: null } })

describe('formulário de ataque', () => {
  test.each(['m', 'ft', 'sq'] as const)('abrir e salvar sem mexer não muda nada, em %s', (unit) => {
    const attack = oneMeter()

    expect(parseAttackForm(attackToForm(attack, unit), attack, unit)).toEqual({ ok: true, value: attack })
  })

  test('um alcance em texto e um ataque sem alcance também voltam iguais', () => {
    const touch: Attack = { ...dagger(), range: { type: 'text', text: 'Toque' } }
    const none: Attack = { ...dagger(), range: null }

    expect(attackToForm(none, 'm').range).toBe('')
    for (const attack of [touch, none]) {
      expect(parseAttackForm(attackToForm(attack, 'm'), attack, 'm')).toEqual({ ok: true, value: attack })
    }
  })

  test('um alcance digitado é lido na unidade da ficha', () => {
    const form = { ...attackToForm(dagger(), 'ft'), range: '20/60' }

    expect(parseAttackForm(form, dagger(), 'ft')).toMatchObject({
      ok: true,
      value: { range: { type: 'distance', meters: 6, longMeters: 18 } },
    })
  })

  test('apagar o alcance deixa o ataque sem alcance', () => {
    const form = { ...attackToForm(dagger(), 'm'), range: '  ' }

    expect(parseAttackForm(form, dagger(), 'm')).toMatchObject({ ok: true, value: { range: null } })
  })

  test('exige o nome', () => {
    const form = { ...attackToForm(dagger(), 'm'), name: ' ' }

    expect(parseAttackForm(form, dagger(), 'm')).toMatchObject({ ok: false, errors: { name: expect.any(String) } })
  })

  test('lê os bônus, vazios como zero', () => {
    const form = attackToForm(dagger(), 'm')
    const typed = { ...form, bonus: '−1', damage: [{ ...form.damage[0]!, bonus: '' }] }

    expect(parseAttackForm(typed, dagger(), 'm')).toMatchObject({ ok: true, value: { bonus: -1, damage: [{ bonus: 0 }] } })
  })

  test('aponta cada bônus que não é inteiro', () => {
    const form = attackToForm(dagger(), 'm')
    const typed = { ...form, bonus: 'x', damage: [form.damage[0]!, { ...form.damage[0]!, bonus: '1,5' }] }

    const parsed = parseAttackForm(typed, dagger(), 'm')

    expect(parsed.ok).toBe(false)
    expect(Object.keys(parsed.ok ? {} : parsed.errors)).toEqual(['bonus', 'damage.1.bonus'])
  })

  test('por salvaguarda o bônus fica escondido: ilegível, vale o anterior', () => {
    const base = { ...dagger(), bonus: 2 }
    const typed = { ...attackToForm(base, 'm'), mode: 'save' as const, bonus: 'x' }

    expect(parseAttackForm(typed, base, 'm')).toMatchObject({ ok: true, value: { mode: 'save', bonus: 2 } })
  })

  test('um rascunho vazio pede só o nome', () => {
    const draft = newAttack('novo', '2024')

    expect(parseAttackForm(attackToForm(draft, 'm'), draft, 'm')).toEqual({
      ok: false,
      errors: { name: expect.any(String) },
    })
  })

  test('a prévia calcula com o que está no formulário, mesmo incompleto', () => {
    const form = { ...attackToForm(dagger(), 'm'), name: '', ability: 'int' as const, bonus: 'x' }

    expect(attackRoll(zumber(), previewAttack(form, dagger())).value).toBe(6)
    expect(attackRoll(zumber(), previewAttack({ ...form, bonus: '1' }, dagger())).value).toBe(7)
  })
})
