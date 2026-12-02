import { describe, expect, test } from 'vitest'
import { newSpell } from '../actions/spells'
import { parseSpellForm, spellToForm } from './spell'

const spell = () => ({
  ...newSpell('m1', '2024', 'zumber-1'),
  name: 'Toque Arrepiante',
  level: 0,
  range: { type: 'distance' as const, meters: 36, longMeters: null },
  components: { v: true, s: true, m: false, material: '' },
})

describe('formulário da magia', () => {
  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseSpellForm(spellToForm(spell(), 'm'), spell(), 'm')).toEqual({ ok: true, value: spell() })
  })

  test('o alcance só é relido se o texto mudou', () => {
    const odd = { ...spell(), range: { type: 'distance' as const, meters: 0.999, longMeters: null } }
    expect(parseSpellForm(spellToForm(odd, 'm'), odd, 'm')).toMatchObject({ ok: true, value: { range: odd.range } })

    const form = { ...spellToForm(spell(), 'm'), range: 'Toque' }
    expect(parseSpellForm(form, spell(), 'm')).toMatchObject({ ok: true, value: { range: { type: 'text', text: 'Toque' } } })
    expect(parseSpellForm({ ...form, range: '' }, spell(), 'm')).toMatchObject({ ok: true, value: { range: null } })
  })

  test('classe vazia é outra origem', () => {
    const form = { ...spellToForm(spell(), 'm'), classId: '' }
    expect(parseSpellForm(form, spell(), 'm')).toMatchObject({ ok: true, value: { classId: null } })
    expect(spellToForm({ ...spell(), classId: null }, 'm').classId).toBe('')
  })

  test('lê o círculo, os componentes e a resolução', () => {
    const form = { ...spellToForm(spell(), 'm'), level: 3, m: true, material: 'um pouco de pó', resolution: 'save' as const, targetSave: 'con' as const }
    expect(parseSpellForm(form, spell(), 'm')).toMatchObject({
      ok: true,
      value: { level: 3, components: { v: true, s: true, m: true, material: 'um pouco de pó' }, resolution: 'save', targetSave: 'con' },
    })
  })

  test('o nome é obrigatório', () => {
    const result = parseSpellForm({ ...spellToForm(spell(), 'm'), name: ' ' }, spell(), 'm')
    expect(Object.keys(result.ok ? {} : result.errors)).toEqual(['name'])
  })
})
