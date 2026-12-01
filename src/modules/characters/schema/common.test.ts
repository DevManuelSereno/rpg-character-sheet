import { describe, expect, test } from 'vitest'
import { AbilitySchema, IdSchema, MetaSchema, OverrideSchema, RulesSchema } from './common'

const accepts = (schema: { safeParse: (v: unknown) => { success: boolean } }, value: unknown) =>
  schema.safeParse(value).success

describe('AbilitySchema', () => {
  test('aceita os seis atributos', () => {
    for (const ability of ['str', 'dex', 'con', 'int', 'wis', 'cha']) {
      expect(accepts(AbilitySchema, ability)).toBe(true)
    }
  })

  test('recusa nome em português', () => {
    expect(accepts(AbilitySchema, 'forca')).toBe(false)
  })
})

describe('RulesSchema', () => {
  test('aceita 2014, 2024 e regras próprias', () => {
    for (const rules of ['2014', '2024', 'custom']) {
      expect(accepts(RulesSchema, rules)).toBe(true)
    }
  })

  test('recusa edição desconhecida', () => {
    expect(accepts(RulesSchema, '2025')).toBe(false)
  })
})

describe('IdSchema', () => {
  test('recusa identificador vazio', () => {
    expect(accepts(IdSchema, '')).toBe(false)
    expect(accepts(IdSchema, 'a1')).toBe(true)
  })
})

describe('OverrideSchema', () => {
  test('aceita sem valor manual, zero e negativo', () => {
    expect(accepts(OverrideSchema, null)).toBe(true)
    expect(accepts(OverrideSchema, 0)).toBe(true)
    expect(accepts(OverrideSchema, -2)).toBe(true)
  })

  test('recusa decimal e campo ausente', () => {
    expect(accepts(OverrideSchema, 1.5)).toBe(false)
    expect(accepts(OverrideSchema, undefined)).toBe(false)
  })
})

describe('MetaSchema', () => {
  test('guarda a edição das regras e a origem', () => {
    expect(MetaSchema.parse({ rules: '2024', origin: null })).toEqual({ rules: '2024', origin: null })
  })

  test('recusa origem ausente', () => {
    expect(accepts(MetaSchema, { rules: '2024' })).toBe(false)
  })
})
