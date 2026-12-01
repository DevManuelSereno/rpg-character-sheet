import { describe, expect, test } from 'vitest'
import { initiative, passiveScore, proficiencyBonus, savingThrow, skillBonus, modifierOf } from '../calc/abilities'
import { armorClass } from '../calc/defense'
import { ABILITIES } from '../schema/common'
import { parseSheet } from '../schema/sheet'
import { demoSheet } from './demo'

describe('ficha de exemplo', () => {
  test('é uma ficha válida', () => {
    expect(parseSheet(demoSheet())).toEqual({ ok: true, sheet: demoSheet() })
  })

  test('usa sempre os mesmos ids', () => {
    expect(demoSheet()).toEqual(demoSheet())
  })

  test('mostra os números do personagem de referência', () => {
    const sheet = demoSheet()

    expect(ABILITIES.map((ability) => modifierOf(sheet, ability))).toEqual([-1, 2, 4, 4, 3, 3])
    expect(ABILITIES.map((ability) => savingThrow(sheet, ability).value)).toEqual([-1, 2, 4, 4, 3, 3])
    expect(proficiencyBonus(sheet).value).toBe(2)
    expect(initiative(sheet).value).toBe(2)
    expect(armorClass(sheet).value).toBe(12)
    expect(skillBonus(sheet, 'arcana').value).toBe(6)
    expect((['insight', 'investigation', 'perception'] as const).map((skill) => passiveScore(sheet, skill).value)).toEqual([15, 16, 13])
  })

  test('traz um exemplo de cada lista que a tela mostra', () => {
    const { features, resources, traits } = demoSheet()

    expect(features.length).toBeGreaterThan(0)
    expect(resources.length).toBeGreaterThan(0)
    expect(traits.proficiencies.languages.length).toBeGreaterThan(0)
    expect(traits.defenses.resistances.length).toBeGreaterThan(0)
    expect(traits.senses.length).toBeGreaterThan(0)
  })

  test('liga toda habilidade com usos a um recurso que existe', () => {
    const sheet = demoSheet()
    const resourceIds = sheet.resources.map((resource) => resource.id)
    const used = sheet.features.map((feature) => feature.resourceId).filter((id) => id !== null)

    expect(used.length).toBeGreaterThan(0)
    expect(used.filter((id) => !resourceIds.includes(id))).toEqual([])
  })
})
