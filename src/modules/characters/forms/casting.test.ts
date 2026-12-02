import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import { castingToForm, readCasting } from './casting'

const casting = () => ({ ability: 'int' as const, dcOverride: null, attackOverride: null, maxPrepared: 4 })

describe('formulário da conjuração', () => {
  test('abrir e aplicar sem mexer não muda nada', () => {
    expect(readCasting(castingToForm(casting()), casting())).toEqual({ value: casting(), errors: {} })
    expect(zumber().identity.classes[0]!.casting).toBeTruthy()
  })

  test('limite vazio é sem limite, e zero vale', () => {
    expect(readCasting({ ...castingToForm(casting()), maxPrepared: '' }, casting()).value.maxPrepared).toBeNull()
    expect(readCasting({ ...castingToForm(casting()), maxPrepared: '0' }, casting()).value.maxPrepared).toBe(0)
  })

  test('lê CD e ataque manuais', () => {
    const form = { ...castingToForm(casting()), dcOverride: { custom: true, text: '16' }, attackOverride: { custom: true, text: '0' } }
    expect(readCasting(form, casting()).value).toMatchObject({ dcOverride: 16, attackOverride: 0 })
  })

  test('aponta o limite e os valores ilegíveis, mantendo os anteriores', () => {
    const form = { ...castingToForm(casting()), maxPrepared: 'x', dcOverride: { custom: true, text: 'y' } }
    const read = readCasting(form, casting())
    expect(Object.keys(read.errors)).toEqual(['maxPrepared', 'dcOverride'])
    expect(read.value).toEqual(casting())
  })
})
