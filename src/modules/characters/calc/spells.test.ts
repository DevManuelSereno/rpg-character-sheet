import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { CharacterSheet } from '../schema/sheet'
import type { Spell } from '../schema/spells'
import { isSpellReady, spellcasting } from './spells'

let n = 0
const spell = (change: Partial<Spell> = {}): Spell => ({
  id: `s${++n}`, name: 'Magia', level: 1, school: '', classId: 'zumber-1', castingTime: '', range: null, target: '',
  duration: '', components: { v: false, s: false, m: false, material: '' }, concentration: false, ritual: false,
  prepared: true, alwaysPrepared: false, resolution: 'none', targetSave: 'dex', effect: '', description: '',
  meta: { rules: '2024', origin: null }, ...change,
})

function withSpells(spells: Spell[], maxPrepared: number | null = null): CharacterSheet {
  const sheet = zumber()
  sheet.spellcasting.spells = spells
  sheet.identity.classes[0]!.casting!.maxPrepared = maxPrepared
  return sheet
}

describe('conjuração por classe', () => {
  test('reproduz a CD e o ataque do Zumber', () => {
    expect(spellcasting(zumber(), 'zumber-1')).toMatchObject({
      dc: { value: 14, parts: [{ key: 'base', value: 8 }, { key: 'proficiency', value: 2 }, { key: 'ability', value: 4 }] },
      attack: { value: 6, parts: [{ key: 'proficiency', value: 2 }, { key: 'ability', value: 4 }] },
    })
  })

  test('aceita CD e ataque manuais', () => {
    const sheet = zumber()
    Object.assign(sheet.identity.classes[0]!.casting!, { dcOverride: 16, attackOverride: 0 })
    expect(spellcasting(sheet, 'zumber-1')).toMatchObject({
      dc: { calculated: 14, value: 16 },
      attack: { calculated: 6, value: 0, overridden: true },
    })
  })

  test('cada classe usa o próprio atributo', () => {
    const sheet = zumber()
    sheet.identity.classes.push({
      ...sheet.identity.classes[0]!, id: 'c2', level: 1,
      casting: { ability: 'wis', dcOverride: null, attackOverride: null, maxPrepared: null },
    })
    expect(spellcasting(sheet, 'c2')).toMatchObject({ dc: { value: 13 }, attack: { value: 5 } })
  })

  test('classe que não existe ou não conjura não tem conjuração', () => {
    const sheet = zumber()
    expect(spellcasting(sheet, 'nao-existe')).toBeNull()
    sheet.identity.classes[0]!.casting = null
    expect(spellcasting(sheet, 'zumber-1')).toBeNull()
  })
})

describe('filtro de preparadas', () => {
  test.each([
    ['truque', { level: 0, prepared: false }, true],
    ['preparada', { prepared: true }, true],
    ['sempre preparada', { prepared: false, alwaysPrepared: true }, true],
    ['não preparada', { prepared: false }, false],
  ])('%s', (_name, change, ready) => {
    expect(isSpellReady(spell(change))).toBe(ready)
  })
})

describe('magias preparadas', () => {
  test('não conta truque, sempre preparada, não preparada nem de outra classe', () => {
    const sheet = withSpells([
      spell(),
      spell({ level: 0 }),
      spell({ alwaysPrepared: true }),
      spell({ prepared: false }),
      spell({ classId: 'outra' }),
      spell({ classId: null }),
    ])
    expect(spellcasting(sheet, 'zumber-1')).toMatchObject({ prepared: 1, max: null, over: false })
  })

  test('avisa quando passa do limite', () => {
    expect(spellcasting(withSpells([spell(), spell()], 1), 'zumber-1')).toMatchObject({ prepared: 2, max: 1, over: true })
  })

  test('no limite não está acima', () => {
    expect(spellcasting(withSpells([spell()], 1), 'zumber-1')).toMatchObject({ prepared: 1, max: 1, over: false })
  })
})
