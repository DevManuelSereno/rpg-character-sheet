import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { PART_LABELS, SKILL_IDS_BY_LABEL, SKILL_LABELS, classLine } from './labels'
import { zumber } from './fixtures/zumber'
import { SKILL_IDS } from './schema/stats'

const calcDir = new URL('./calc/', import.meta.url)

const partKeys = () => {
  const sources = readdirSync(calcDir).filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  const keys = sources.flatMap((file) =>
    [...readFileSync(new URL(file, calcDir), 'utf8').matchAll(/\bkey: '(\w+)'/g)].map((match) => match[1]!),
  )
  return [...new Set(keys)]
}

describe('rótulos', () => {
  test('toda parcela usada nos cálculos tem nome', () => {
    const keys = partKeys()

    expect(keys).toContain('passiveBase')
    expect(keys.filter((key) => !PART_LABELS[key])).toEqual([])
  })

  test('as perícias saem em ordem alfabética do nome em português', () => {
    expect(SKILL_IDS_BY_LABEL).toHaveLength(SKILL_IDS.length)
    expect(SKILL_IDS_BY_LABEL.slice(0, 5).map((skill) => SKILL_LABELS[skill])).toEqual([
      'Acrobacia', 'Arcana', 'Atletismo', 'Atuação', 'Enganação',
    ])
  })

  test('a linha da classe traz nome, subclasse e nível', () => {
    const entry = zumber().identity.classes[0]!

    expect(classLine(entry)).toBe('Mago (Necromancia) 3')
    expect(classLine({ ...entry, subclass: '' })).toBe('Mago 3')
    expect(classLine({ ...entry, name: ' ', subclass: '' })).toBe('Classe sem nome 3')
  })
})
