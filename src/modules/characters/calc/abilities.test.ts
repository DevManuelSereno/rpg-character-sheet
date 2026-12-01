import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import type { CharacterSheet } from '../schema/sheet'
import {
  abilityModifier,
  abilityScore,
  hitDiceTotal,
  initiative,
  modifierOf,
  passiveScore,
  proficiencyBonus,
  savingThrow,
  skillBonus,
  toolBonus,
  totalLevel,
} from './abilities'
import { derive, remaining } from './derived'

/** o Zumber com uma alteração */
function changed(change: (sheet: CharacterSheet) => void): CharacterSheet {
  const sheet = zumber()
  change(sheet)
  return sheet
}
const wizard = (sheet: CharacterSheet) => sheet.identity.classes[0]!
const withLevels = (...levels: number[]) =>
  changed((s) => {
    s.identity.classes = levels.map((level, i) => ({ ...wizard(zumber()), id: `c${i}`, level }))
  })

describe('derive', () => {
  test('soma as parcelas', () => {
    const parts = [{ key: 'a', value: 2 }, { key: 'b', value: -5 }]
    expect(derive(parts, null)).toEqual({ calculated: -3, value: -3, overridden: false, parts })
  })

  test('usa o valor manual sem perder o calculado, mesmo quando é zero', () => {
    expect(derive([{ key: 'a', value: 6 }], 0)).toMatchObject({ calculated: 6, value: 0, overridden: true })
  })
})

describe('remaining', () => {
  test('nunca fica negativo quando o total baixa depois do gasto', () => {
    expect([remaining(3, 1), remaining(1, 3), remaining(0, 0)]).toEqual([2, 0, 0])
  })
})

describe('atributos', () => {
  test('modificador arredonda para baixo', () => {
    expect([1, 8, 9, 10, 11, 15, 17, 18, 30].map(abilityModifier)).toEqual([-5, -1, -1, 0, 0, 2, 3, 4, 10])
  })

  test('valor soma base e bônus', () => {
    const sheet = changed((s) => { s.abilities.int.bonus = 2 })
    expect(abilityScore(sheet, 'int')).toEqual({
      calculated: 20, value: 20, overridden: false,
      parts: [{ key: 'base', value: 18 }, { key: 'bonus', value: 2 }],
    })
    expect(modifierOf(sheet, 'int')).toBe(5)
  })

  test('modificador vem do valor em uso', () => {
    const sheet = changed((s) => { s.abilities.str.override = 20 })
    expect(modifierOf(sheet, 'str')).toBe(5)
    expect(abilityScore(sheet, 'str')).toMatchObject({ calculated: 8, value: 20, overridden: true })
  })
})

describe('nível e proficiência', () => {
  test('nível total soma as classes', () => {
    expect(totalLevel(withLevels(3, 2))).toBe(5)
  })

  test.each([[1, 2], [4, 2], [5, 3], [9, 4], [13, 5], [17, 6], [20, 6]])('nível %i dá +%i', (level, bonus) => {
    expect(proficiencyBonus(withLevels(level)).value).toBe(bonus)
  })

  test('sem classe vale +2', () => {
    expect(proficiencyBonus(withLevels()).value).toBe(2)
  })

  test('acima do nível 20 não bloqueia e para em +6', () => {
    expect(proficiencyBonus(withLevels(20, 7)).value).toBe(6)
  })

  test('aceita valor manual', () => {
    const sheet = changed((s) => { s.combat.proficiencyBonus.override = 3 })
    expect(proficiencyBonus(sheet)).toMatchObject({ calculated: 2, value: 3, overridden: true })
    expect(skillBonus(sheet, 'arcana').value).toBe(7)
  })
})

describe('salvaguardas', () => {
  test('sem proficiência vale o modificador', () => {
    expect(savingThrow(zumber(), 'int').value).toBe(4)
    expect(savingThrow(zumber(), 'str').value).toBe(-1)
  })

  test('soma proficiência e outro bônus', () => {
    const sheet = changed((s) => { s.abilities.int.save = { proficient: true, bonus: 1, override: null } })
    expect(savingThrow(sheet, 'int')).toMatchObject({
      value: 7,
      parts: [{ key: 'ability', value: 4 }, { key: 'proficiency', value: 2 }, { key: 'bonus', value: 1 }],
    })
  })

  test('aceita valor manual', () => {
    const sheet = changed((s) => { s.abilities.int.save.override = 9 })
    expect(savingThrow(sheet, 'int')).toMatchObject({ calculated: 4, value: 9 })
  })
})

describe('perícias', () => {
  test('reproduz o Zumber', () => {
    const sheet = zumber()
    expect(['arcana', 'insight', 'investigation', 'perception', 'athletics'].map(
      (s) => skillBonus(sheet, s as 'arcana').value,
    )).toEqual([6, 5, 6, 3, -1])
  })

  test('especialista soma a proficiência duas vezes', () => {
    const sheet = changed((s) => { s.skills.arcana.level = 2 })
    expect(skillBonus(sheet, 'arcana').value).toBe(8)
  })

  test('usa o atributo escolhido na perícia', () => {
    const sheet = changed((s) => { s.skills.athletics.ability = 'dex' })
    expect(skillBonus(sheet, 'athletics').value).toBe(2)
  })

  test('valor manual zero continua manual', () => {
    const sheet = changed((s) => { s.skills.arcana.override = 0 })
    expect(skillBonus(sheet, 'arcana')).toMatchObject({ value: 0, calculated: 6, overridden: true })
  })

  test('valor manual sobrevive à mudança de atributo', () => {
    const sheet = changed((s) => {
      s.skills.arcana.override = 9
      s.abilities.int.base = 10
    })
    expect(skillBonus(sheet, 'arcana')).toMatchObject({ value: 9, calculated: 2 })
  })
})

describe('passivas', () => {
  test('reproduz o Zumber', () => {
    const sheet = zumber()
    expect((['insight', 'investigation', 'perception'] as const).map((p) => passiveScore(sheet, p).value)).toEqual([15, 16, 13])
  })

  test('parte do valor em uso da perícia', () => {
    const sheet = changed((s) => { s.skills.perception.override = 8 })
    expect(passiveScore(sheet, 'perception').value).toBe(18)
  })

  test('aceita valor manual', () => {
    const sheet = changed((s) => { s.traits.passiveOverrides.perception = 20 })
    expect(passiveScore(sheet, 'perception')).toMatchObject({ calculated: 13, value: 20, overridden: true })
  })
})

describe('iniciativa', () => {
  test('é o modificador de Destreza mais o bônus', () => {
    expect(initiative(zumber()).value).toBe(2)
    expect(initiative(changed((s) => { s.combat.initiative.bonus = -1 })).value).toBe(1)
  })

  test('aceita valor manual', () => {
    expect(initiative(changed((s) => { s.combat.initiative.override = 5 }))).toMatchObject({ calculated: 2, value: 5 })
  })
})

describe('ferramentas', () => {
  const withTool = (level: 0 | 1 | 2, bonus = 0, override: number | null = null) =>
    changed((s) => { s.traits.tools = [{ id: 't1', name: 'Ferramenta', ability: 'int', level, bonus, override }] })

  test('soma atributo e proficiência', () => {
    expect([0, 1, 2].map((level) => toolBonus(withTool(level as 0), 't1')?.value)).toEqual([4, 6, 8])
  })

  test('soma o outro bônus', () => {
    expect(toolBonus(withTool(1, 1), 't1')).toMatchObject({
      value: 7,
      parts: [{ key: 'ability', value: 4 }, { key: 'proficiency', value: 2 }, { key: 'bonus', value: 1 }],
    })
  })

  test('aceita valor manual', () => {
    expect(toolBonus(withTool(1, 1, 0), 't1')).toMatchObject({ calculated: 7, value: 0, overridden: true })
  })

  test('ferramenta que não existe não tem bônus', () => {
    expect(toolBonus(zumber(), 'nao-existe')).toBeNull()
  })
})

describe('dados de vida', () => {
  test('o total é o nível da classe', () => {
    expect(hitDiceTotal(wizard(zumber())).value).toBe(3)
  })

  test('baixar o nível não deixa o disponível negativo', () => {
    const entry = { ...wizard(zumber()), level: 1, hitDiceUsed: 3 }
    expect(remaining(hitDiceTotal(entry).value, entry.hitDiceUsed)).toBe(0)
  })

  test('aceita total manual', () => {
    expect(hitDiceTotal({ ...wizard(zumber()), hitDiceTotal: 5 })).toMatchObject({ calculated: 3, value: 5, overridden: true })
  })
})
