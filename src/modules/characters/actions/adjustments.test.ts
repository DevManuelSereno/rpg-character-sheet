import { describe, expect, test } from 'vitest'
import { abilityScore, initiative, proficiencyBonus, skillBonus } from '../calc/abilities'
import { armorClass, walkSpeed } from '../calc/defense'
import { zumber } from '../fixtures/zumber'
import { parseSheet } from '../schema/sheet'
import {
  setHitDice,
  setProficiencyOverride,
  updateAbility,
  updateModifier,
  updateSettings,
  updateSkill,
  updateSpeed,
} from './adjustments'

const sheet = () => zumber()

describe('ajustes', () => {
  test('o valor manual sobrevive a mudar a base', () => {
    const manual = updateAbility(sheet(), 'int', { ...sheet().abilities.int, override: 20 })
    const changed = updateAbility(manual, 'int', { ...manual.abilities.int, base: 10 })

    expect(abilityScore(changed, 'int')).toMatchObject({ calculated: 10, value: 20, overridden: true })
  })

  test('mudar um atributo recalcula o que depende dele', () => {
    const changed = updateAbility(sheet(), 'dex', { ...sheet().abilities.dex, base: 20 })

    expect([initiative(changed).value, armorClass(changed).value, skillBonus(changed, 'stealth').value]).toEqual([5, 15, 5])
  })

  test('perícia, CA e iniciativa trocam só o seu registro', () => {
    const skill = updateSkill(sheet(), 'arcana', { ...sheet().skills.arcana, level: 2 })
    expect(skillBonus(skill, 'arcana').value).toBe(8)
    expect(skill.skills.insight).toEqual(sheet().skills.insight)

    const ac = updateModifier(sheet(), 'armorClass', { bonus: 1, override: null, notes: 'anel' })
    expect(armorClass(ac).value).toBe(13)
    expect(ac.combat.initiative).toEqual(sheet().combat.initiative)

    expect(initiative(updateModifier(sheet(), 'initiative', { bonus: 0, override: 7, notes: '' })).value).toBe(7)
  })

  test('deslocamento, proficiência e configurações', () => {
    expect(walkSpeed(updateSpeed(sheet(), { ...sheet().combat.speed, bonus: 3 }))).toBe(12)
    expect(proficiencyBonus(setProficiencyOverride(sheet(), 4))).toMatchObject({ calculated: 2, value: 4 })
    expect(proficiencyBonus(setProficiencyOverride(setProficiencyOverride(sheet(), 4), null)).overridden).toBe(false)

    const settings = { ...sheet().settings, distanceUnit: 'ft' as const, showStandardActions: false }
    expect(updateSettings(sheet(), settings).settings).toEqual(settings)
  })

  test('o dado de vida e os gastos de uma classe', () => {
    const changed = setHitDice(sheet(), 'zumber-1', 10, 2)

    expect(changed.identity.classes[0]).toMatchObject({ hitDie: 10, hitDiceUsed: 2, level: 3 })
    expect(parseSheet(changed).ok).toBe(true)
  })
})
