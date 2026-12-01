import { expect, test } from 'vitest'
import { matchesQuery } from './search'

test('a busca ignora maiúsculas, acentos e espaços nas pontas', () => {
  expect(['poção', 'POCAO', ' cura ', 'de cur'].map((query) => matchesQuery('Beber poção de cura', query))).toEqual([
    true, true, true, true,
  ])
  expect(matchesQuery('Beber poção de cura', 'adaga')).toBe(false)
})

test('sem texto, tudo passa', () => {
  expect(matchesQuery('Adaga', '   ')).toBe(true)
})
