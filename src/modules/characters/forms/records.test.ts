import { describe, expect, test } from 'vitest'
import { demoSheet } from '../fixtures/demo'
import { featureToForm, parseFeatureForm } from './feature'
import { masteryToForm, parseMasteryForm, parseMasteryMax } from './mastery'
import { parseResourceForm, resourceToForm } from './resource'

const feature = () => demoSheet().features[1]!
const resource = () => demoSheet().resources[1]!
const mastery = { id: 'm1', weapon: 'Adaga', property: 'Exemplo' }

describe('formulário de habilidade', () => {
  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseFeatureForm(featureToForm(feature()), feature())).toEqual({ ok: true, value: feature() })
  })

  test('"nenhum recurso" volta como nulo', () => {
    const form = { ...featureToForm(feature()), resourceId: '' }

    expect(parseFeatureForm(form, feature())).toMatchObject({ ok: true, value: { resourceId: null } })
  })

  test('mantém a referência a um recurso que não existe', () => {
    const orphan = { ...feature(), resourceId: 'sumiu' }

    expect(parseFeatureForm(featureToForm(orphan), orphan)).toEqual({ ok: true, value: orphan })
  })

  test('lê o detalhe da origem e a edição das regras', () => {
    const form = { ...featureToForm(feature()), sourceDetail: 'Mago 3', rules: '2014' as const }

    expect(parseFeatureForm(form, feature())).toMatchObject({
      ok: true,
      value: { sourceDetail: 'Mago 3', meta: { rules: '2014', origin: feature().meta.origin } },
    })
    expect(parseFeatureForm(form, feature())).not.toHaveProperty('value.rules')
  })

  test('exige o nome', () => {
    const form = { ...featureToForm(feature()), name: '' }

    expect(parseFeatureForm(form, feature())).toMatchObject({ ok: false, errors: { name: expect.any(String) } })
  })
})

describe('formulário de recurso', () => {
  test('abrir e salvar sem mexer não muda nada, nem um total acima do que se pode digitar', () => {
    const large = { ...resource(), total: 40 }

    expect(parseResourceForm(resourceToForm(resource()), resource())).toEqual({ ok: true, value: resource() })
    expect(parseResourceForm(resourceToForm(large), large)).toEqual({ ok: true, value: large })
  })

  test.each(['0', '21', '', 'x'])('recusa o total %j', (total) => {
    const form = { ...resourceToForm(resource()), total }

    expect(parseResourceForm(form, resource())).toMatchObject({ ok: false, errors: { total: expect.any(String) } })
  })

  test('baixar o total não apaga os usos gastos', () => {
    const form = { ...resourceToForm({ ...resource(), used: 3 }), total: '2' }

    expect(parseResourceForm(form, { ...resource(), used: 3 })).toMatchObject({ ok: true, value: { total: 2, used: 3 } })
  })

  test('exige o nome', () => {
    const form = { ...resourceToForm(resource()), name: ' ' }

    expect(parseResourceForm(form, resource())).toMatchObject({ ok: false, errors: { name: expect.any(String) } })
  })
})

describe('formulário de maestria', () => {
  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseMasteryForm(masteryToForm(mastery), mastery)).toEqual({ ok: true, value: mastery })
  })

  test('exige a arma e a propriedade', () => {
    const parsed = parseMasteryForm({ weapon: '', property: ' ' }, mastery)

    expect(Object.keys(parsed.ok ? {} : parsed.errors)).toEqual(['weapon', 'property'])
  })

  test('o limite aceita vazio ou de 1 a 20', () => {
    expect(['', ' 2 ', '20'].map((text) => parseMasteryMax(text))).toEqual([
      { ok: true, value: null },
      { ok: true, value: 2 },
      { ok: true, value: 20 },
    ])
    for (const text of ['0', '21', 'x']) {
      expect(parseMasteryMax(text)).toMatchObject({ ok: false, errors: { max: expect.any(String) } })
    }
  })
})
