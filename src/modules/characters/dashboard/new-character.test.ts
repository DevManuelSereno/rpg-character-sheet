import { describe, expect, test } from 'vitest'
import { createEmptySheet } from '../schema/factory'
import { firstInvalid, parseNewCharacter } from './new-character'

const valid = {
  name: 'Bruna',
  className: 'Bardo',
  level: '4',
  rules: '2024',
  species: 'Elfo',
  background: '',
  str: '8',
  dex: '14',
  con: '12',
  int: '10',
  wis: '10',
  cha: '16',
}

describe('formulário de novo personagem', () => {
  test('converte o texto do formulário na entrada da ficha', () => {
    expect(parseNewCharacter(valid)).toEqual({
      ok: true,
      input: {
        name: 'Bruna',
        className: 'Bardo',
        level: 4,
        rules: '2024',
        species: 'Elfo',
        background: '',
        abilities: { str: 8, dex: 14, con: 12, int: 10, wis: 10, cha: 16 },
      },
    })
  })

  test('só o nome é obrigatório; o resto pode ficar em branco', () => {
    const result = parseNewCharacter({ ...valid, className: '', species: '', background: '' })

    expect(result).toMatchObject({ ok: true, input: { className: '', species: '' } })
  })

  test('tira os espaços das pontas', () => {
    expect(parseNewCharacter({ ...valid, name: '  Bruna ', level: ' 4 ' })).toMatchObject({
      ok: true,
      input: { name: 'Bruna', level: 4 },
    })
  })

  test('o que sai do formulário vira uma ficha válida', () => {
    const parsed = parseNewCharacter(valid)
    if (!parsed.ok) throw new Error('deveria ser válido')

    const sheet = createEmptySheet(parsed.input)

    expect(sheet.identity.name).toBe('Bruna')
    expect(sheet.abilities.cha.base).toBe(16)
  })

  test('sem nome, pede o nome', () => {
    expect(parseNewCharacter({ ...valid, name: '   ' })).toEqual({
      ok: false,
      errors: { name: 'Dê um nome ao personagem.' },
    })
  })

  test('nível fora de 1 a 20, vazio, com letra ou decimal é recusado', () => {
    for (const level of ['0', '21', '', 'dez', '2,5', '-1']) {
      expect(parseNewCharacter({ ...valid, level })).toEqual({
        ok: false,
        errors: { level: 'Use um nível de 1 a 20.' },
      })
    }
  })

  test('atributo fora de 1 a 30 é recusado, com a mensagem no campo certo', () => {
    expect(parseNewCharacter({ ...valid, dex: '0', wis: '31' })).toEqual({
      ok: false,
      errors: { dex: 'De 1 a 30.', wis: 'De 1 a 30.' },
    })
  })

  test('regras desconhecidas são recusadas', () => {
    expect(parseNewCharacter({ ...valid, rules: '2030' })).toMatchObject({ ok: false, errors: { rules: expect.any(String) } })
  })

  test('o foco vai para o primeiro erro na ordem da tela', () => {
    const result = parseNewCharacter({ ...valid, cha: '0', level: '0', name: '' })
    if (result.ok) throw new Error('deveria falhar')

    expect(firstInvalid(result.errors)).toBe('name')
    expect(firstInvalid({ cha: 'x', level: 'y' })).toBe('level')
    expect(firstInvalid({})).toBeUndefined()
  })
})
