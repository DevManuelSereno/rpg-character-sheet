import { afterEach, expect, test, vi } from 'vitest'
import { newId } from './new-id'

afterEach(() => {
  vi.unstubAllGlobals()
})

const distinct = () => new Set(Array.from({ length: 50 }, newId))

test('cada chamada dá um id diferente', () => {
  expect(distinct().size).toBe(50)
})

test('funciona fora de HTTPS e de localhost, onde não há randomUUID', () => {
  const real = globalThis.crypto
  vi.stubGlobal('crypto', { getRandomValues: (array: Uint8Array) => real.getRandomValues(array) })

  const ids = distinct()

  expect(ids.size).toBe(50)
  expect([...ids].every((id) => id.length > 0)).toBe(true)
})
