import type { Feature } from '../schema/combat'
import type { CharacterSheet } from '../schema/sheet'
import { zumber } from './zumber'

/** o Zumber com exemplos inventados nas listas, para o protótipo ter o que mostrar */
export function demoSheet(): CharacterSheet {
  const sheet = zumber()

  Object.assign(sheet.identity, { pronouns: 'Ele/Dele', species: 'Yuan-ti Puro-Sangue', xp: 0, xpNext: 2700 })

  sheet.resources = [
    { id: 'demo-recuperacao', name: 'Recuperação Arcana', total: 1, used: 0, recover: 'long' },
    { id: 'demo-recurso', name: 'Recurso de exemplo', total: 3, used: 1, recover: 'short' },
  ]

  sheet.features = [
    feature('demo-feat-recuperacao', 'Recuperação Arcana', 'class', 'Mago 1', 'none', 'demo-recuperacao'),
    feature('demo-feat-usos', 'Habilidade com usos', 'class', 'Mago 2', 'action', 'demo-recurso'),
    feature('demo-feat-especie', 'Traço de espécie de exemplo', 'species', 'Yuan-ti', 'none'),
    feature('demo-feat-reacao', 'Reação de exemplo', 'other', '', 'reaction'),
  ]

  sheet.traits.proficiencies.weapons = ['Adaga', 'Besta leve']
  sheet.traits.proficiencies.languages = ['Comum', 'Abissal', 'Dracônico']
  sheet.traits.defenses.resistances = ['Veneno']
  sheet.traits.senses = [{ id: 'demo-visao', name: 'Visão no escuro', rangeM: 18 }]

  return sheet
}

function feature(
  id: string,
  name: string,
  source: Feature['source'],
  sourceDetail: string,
  cost: Feature['cost'],
  resourceId: string | null = null,
): Feature {
  return {
    id, name, source, sourceDetail, cost, resourceId,
    description: 'Descrição de exemplo.',
    meta: { rules: '2024', origin: null },
  }
}
