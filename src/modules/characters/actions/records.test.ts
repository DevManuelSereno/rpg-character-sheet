import { describe, expect, test } from 'vitest'
import { demoSheet } from '../fixtures/demo'
import { parseSheet } from '../schema/sheet'
import {
  newAttack,
  newFeature,
  newMastery,
  newResource,
  removeAttack,
  removeFeature,
  removeMastery,
  removeResource,
  resourceUsers,
  saveAttack,
  saveFeature,
  saveMastery,
  saveResource,
  setMasteryMax,
} from './records'

const sheet = () => demoSheet()
const names = (list: { name: string }[]) => list.map((record) => record.name)

describe('ataques', () => {
  test('um ataque novo entra no fim', () => {
    const saved = saveAttack(sheet(), { ...newAttack('novo', '2024'), name: 'Cajado' })

    expect(names(saved.attacks)).toEqual(['Adaga', 'Toque Arrepiante', 'Cajado'])
  })

  test('um ataque existente é trocado no lugar', () => {
    const [dagger] = sheet().attacks
    const saved = saveAttack(sheet(), { ...dagger!, name: 'Adaga de prata' })

    expect(names(saved.attacks)).toEqual(['Adaga de prata', 'Toque Arrepiante'])
  })

  test('remover tira só aquele', () => {
    expect(names(removeAttack(sheet(), 'zumber-adaga').attacks)).toEqual(['Toque Arrepiante'])
  })

  test('o rascunho preenchido forma uma ficha válida', () => {
    const saved = saveAttack(sheet(), { ...newAttack('novo', '2014'), name: 'Cajado' })

    expect(parseSheet(saved).ok).toBe(true)
    expect(saved.attacks.at(-1)).toMatchObject({ mode: 'attack', proficient: true, meta: { rules: '2014', origin: null } })
  })
})

describe('habilidades', () => {
  test('a nova nasce com o custo da seção', () => {
    const saved = saveFeature(sheet(), { ...newFeature('nova', 'bonus', '2024'), name: 'Passo' })

    expect(saved.features.at(-1)).toMatchObject({ name: 'Passo', cost: 'bonus', resourceId: null })
    expect(parseSheet(saved).ok).toBe(true)
  })

  test('troca no lugar e remove', () => {
    const [first] = sheet().features

    expect(saveFeature(sheet(), { ...first!, name: 'Outra' }).features[0]!.name).toBe('Outra')
    expect(removeFeature(sheet(), first!.id).features).toHaveLength(sheet().features.length - 1)
  })
})

describe('recursos', () => {
  test('quem usa um recurso', () => {
    expect(names(resourceUsers(sheet(), 'demo-recurso'))).toEqual(['Habilidade com usos'])
  })

  test('remover um recurso solta as habilidades que apontavam para ele, e só elas', () => {
    const removed = removeResource(sheet(), 'demo-recuperacao')

    expect(removed.resources.map((resource) => resource.id)).toEqual(['demo-recurso'])
    expect(removed.features.map((feature) => feature.resourceId)).toEqual([null, 'demo-recurso', null, null])
  })

  test('salva um novo recurso válido', () => {
    const saved = saveResource(sheet(), { ...newResource('novo'), name: 'Foco' })

    expect(saved.resources).toHaveLength(3)
    expect(parseSheet(saved).ok).toBe(true)
  })
})

describe('maestria de armas', () => {
  test('adiciona, troca e remove', () => {
    const added = saveMastery(sheet(), { ...newMastery('m1'), weapon: 'Adaga', property: 'Exemplo' })
    expect(added.mastery.items).toEqual([{ id: 'm1', weapon: 'Adaga', property: 'Exemplo' }])

    const changed = saveMastery(added, { id: 'm1', weapon: 'Adaga', property: 'Outra' })
    expect(changed.mastery.items).toEqual([{ id: 'm1', weapon: 'Adaga', property: 'Outra' }])

    expect(removeMastery(changed, 'm1').mastery.items).toEqual([])
  })

  test('o limite é opcional', () => {
    expect(setMasteryMax(sheet(), 2).mastery.max).toBe(2)
    expect(setMasteryMax(setMasteryMax(sheet(), 2), null).mastery.max).toBeNull()
  })
})
