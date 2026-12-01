import { describe, expect, test } from 'vitest'
import type { CharacterSummary } from '../services/character-service'
import { DEFAULT_FILTER, classOptions, editedAgo, visibleCharacters } from './list'

const character = (id: string, name: string, overrides: Partial<CharacterSummary> = {}): CharacterSummary => ({
  id,
  name,
  level: 1,
  classes: '',
  species: '',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
})

const zumber = character('z', 'Zumber', { level: 3, classes: 'Mago', updatedAt: '2026-03-01T00:00:00Z' })
const ilsa = character('i', 'Ílsa', { level: 8, classes: 'Guerreiro', updatedAt: '2026-02-01T00:00:00Z' })
const bruna = character('b', 'Bruna', { level: 8, classes: 'Mago / Guerreiro', updatedAt: '2026-01-01T00:00:00Z' })
const all = [bruna, zumber, ilsa]

const names = (items: CharacterSummary[]) => items.map((item) => item.name)

describe('buscar, filtrar e ordenar', () => {
  test('sem filtro, os mais recentemente editados primeiro', () => {
    expect(names(visibleCharacters(all, DEFAULT_FILTER))).toEqual(['Zumber', 'Ílsa', 'Bruna'])
  })

  test('busca pelo nome sem ligar para acento nem caixa', () => {
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, query: 'ilsa' }))).toEqual(['Ílsa'])
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, query: '  ZUM ' }))).toEqual(['Zumber'])
  })

  test('filtra pela classe, inclusive quando o personagem é multiclasse', () => {
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, className: 'Mago' }))).toEqual(['Zumber', 'Bruna'])
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, className: 'Guerreiro' }))).toEqual(['Ílsa', 'Bruna'])
  })

  test('a classe tem de ser inteira: "Mag" não acha "Mago"', () => {
    expect(visibleCharacters(all, { ...DEFAULT_FILTER, className: 'Mag' })).toEqual([])
  })

  test('ordena por nome em português, ignorando o acento', () => {
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, sort: 'name' }))).toEqual(['Bruna', 'Ílsa', 'Zumber'])
  })

  test('ordena por nível, do maior para o menor, e desempata pelo nome', () => {
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, sort: 'level' }))).toEqual(['Bruna', 'Ílsa', 'Zumber'])
  })

  test('busca e filtro juntos; sem resultado devolve vazio', () => {
    expect(names(visibleCharacters(all, { ...DEFAULT_FILTER, className: 'Mago', query: 'bru' }))).toEqual(['Bruna'])
    expect(visibleCharacters(all, { ...DEFAULT_FILTER, className: 'Mago', query: 'ilsa' })).toEqual([])
  })

  test('não altera a lista original', () => {
    const before = names(all)
    visibleCharacters(all, { ...DEFAULT_FILTER, sort: 'name' })

    expect(names(all)).toEqual(before)
  })
})

describe('opções de classe', () => {
  test('cada classe uma vez, em ordem alfabética, e sem a classe vazia', () => {
    expect(classOptions([...all, character('s', 'Sem classe')])).toEqual(['Guerreiro', 'Mago'])
  })

  test('sem personagens, não há opção', () => {
    expect(classOptions([])).toEqual([])
  })
})

describe('quando foi editada', () => {
  const now = new Date(2026, 11, 10, 15, 0, 0)
  const ago = (days: number, hours = 12) => new Date(2026, 11, 10 - days, hours, 0, 0).toISOString()

  test('menos de um minuto é "agora"', () => {
    expect(editedAgo(new Date(now.getTime() - 30_000).toISOString(), now)).toBe('agora')
  })

  test('no mesmo dia é "hoje"; no dia anterior, "ontem"', () => {
    expect(editedAgo(ago(0, 8), now)).toBe('hoje')
    expect(editedAgo(ago(1, 23), now)).toBe('ontem')
  })

  test('até uma semana, em dias; depois, em semanas', () => {
    expect(editedAgo(ago(5), now)).toBe('há 5 dias')
    expect(editedAgo(ago(7), now)).toBe('há 1 semana')
    expect(editedAgo(ago(21), now)).toBe('há 3 semanas')
  })

  test('de um mês em diante mostra a data', () => {
    expect(editedAgo(ago(40), now)).toMatch(/^em \d{2}\/\d{2}\/\d{4}$/)
  })

  test('data ilegível não quebra', () => {
    expect(editedAgo('ontem?', now)).toBe('')
  })
})
