import { describe, expect, test } from 'vitest'
import { passiveScore, toolBonus } from '../calc/abilities'
import { demoSheet } from '../fixtures/demo'
import { parseSheet, type CharacterSheet } from '../schema/sheet'
import {
  addTag,
  cycleSkillProficiency,
  newTool,
  removeSense,
  removeTag,
  removeTool,
  saveSense,
  saveTool,
  setConditions,
  setDefenseDetails,
  setExhaustion,
  setPassiveOverride,
} from './traits'

const sheet = () => demoSheet()

describe('marcador de proficiência', () => {
  test('gira entre sem proficiência, proficiente e especialista', () => {
    const levels = [1, 2, 3].map((turns) => {
      let current: CharacterSheet = sheet()
      for (let turn = 0; turn < turns; turn++) current = cycleSkillProficiency(current, 'arcana')
      return current.skills.arcana.level
    })

    expect(sheet().skills.arcana.level).toBe(1)
    expect(levels).toEqual([2, 0, 1])
  })
})

describe('etiquetas de defesas e proficiências', () => {
  test('entram sem os espaços das pontas, em qualquer das listas', () => {
    expect(addTag(sheet(), 'resistances', '  Fogo ').traits.defenses.resistances).toEqual(['Veneno', 'Fogo'])
    expect(addTag(sheet(), 'languages', 'Élfico').traits.proficiencies.languages.at(-1)).toBe('Élfico')
  })

  test.each(['', '   ', 'veneno', ' Veneno '])('não repete nem aceita vazio: %j', (text) => {
    expect(addTag(sheet(), 'resistances', text)).toEqual(sheet())
  })

  test('remover tira só a da posição', () => {
    const removed = removeTag(sheet(), 'languages', 1)

    expect(removed.traits.proficiencies.languages).toEqual(['Comum', 'Dracônico'])
    expect(removed.traits.proficiencies.weapons).toEqual(sheet().traits.proficiencies.weapons)
  })

  test('os detalhes das defesas são texto livre', () => {
    expect(setDefenseDetails(sheet(), 'só à noite').traits.defenses.details).toBe('só à noite')
  })
})

describe('condições e exaustão', () => {
  test('as condições não repetem', () => {
    expect(setConditions(sheet(), ['prone', 'poisoned', 'prone']).traits.conditions).toEqual(['prone', 'poisoned'])
  })

  test.each([
    [3, 3],
    [-1, 0],
    [9, 6],
    [1.7, 1],
    [Number.NaN, 0],
  ])('exaustão %d vira %d', (typed, level) => {
    expect(setExhaustion(sheet(), typed).traits.exhaustion).toBe(level)
  })
})

describe('passivas, sentidos e ferramentas', () => {
  test('a passiva manual vale e, vazia, volta ao cálculo', () => {
    const manual = setPassiveOverride(sheet(), 'insight', 20)

    expect(passiveScore(manual, 'insight')).toMatchObject({ value: 20, calculated: 15 })
    expect(setPassiveOverride(manual, 'insight', null)).toEqual(sheet())
  })

  test('salva e remove um sentido', () => {
    const added = saveSense(sheet(), { id: 'faro', name: 'Faro', rangeM: null })

    expect(added.traits.senses.map((sense) => sense.name)).toEqual(['Visão no escuro', 'Faro'])
    expect(removeSense(added, 'demo-visao').traits.senses.map((sense) => sense.name)).toEqual(['Faro'])
  })

  test('salva, troca e remove uma ferramenta', () => {
    const added = saveTool(sheet(), { ...newTool('t1'), name: 'Ferramentas de ladrão' })
    expect(toolBonus(added, 't1')!.value).toBe(4)
    expect(parseSheet(added).ok).toBe(true)

    const expert = saveTool(added, { ...added.traits.tools[0]!, level: 2 })
    expect(expert.traits.tools).toHaveLength(1)
    expect(toolBonus(expert, 't1')!.value).toBe(6)

    expect(removeTool(expert, 't1').traits.tools).toEqual([])
  })
})
