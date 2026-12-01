import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import { createEmptySheet } from '../schema/factory'
import { summarize, toRow } from './summary'

describe('resumo da ficha para a lista', () => {
  test('o Zumber', () => {
    expect(summarize(zumber())).toEqual({ name: 'Zumber', level: 3, classes: 'Mago', species: '' })
  })

  test('leva a espécie, sem espaços sobrando', () => {
    expect(summarize(createEmptySheet({ name: 'Lia', species: ' Elfo ' })).species).toBe('Elfo')
  })

  test('multiclasse soma os níveis e junta as classes', () => {
    const sheet = createEmptySheet({ name: 'Ilsa', className: 'Guerreiro', level: 2 })
    const [first] = sheet.identity.classes
    sheet.identity.classes.push({ ...first!, id: 'outra', name: 'Mago', level: 3 })

    expect(summarize(sheet)).toMatchObject({ level: 5, classes: 'Guerreiro / Mago' })
  })

  test('ficha recém-criada só com o nome tem classe vazia e nível 1', () => {
    expect(summarize(createEmptySheet({ name: '  Bruna ' }))).toEqual({
      name: 'Bruna',
      level: 1,
      classes: '',
      species: '',
    })
  })

  test('a linha do banco leva o resumo, a versão do schema e a ficha inteira', () => {
    const sheet = zumber()

    expect(toRow(sheet)).toEqual({ ...summarize(sheet), schema_version: sheet.schemaVersion, sheet_data: sheet })
  })
})
