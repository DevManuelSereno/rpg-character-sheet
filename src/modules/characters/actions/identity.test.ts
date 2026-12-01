import { expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import { toggleInspiration } from './identity'

test('a inspiração liga e desliga sem tocar no resto', () => {
  const inspired = toggleInspiration(zumber())

  expect(inspired.identity).toEqual({ ...zumber().identity, inspiration: true })
  expect(toggleInspiration(inspired)).toEqual(zumber())
})
