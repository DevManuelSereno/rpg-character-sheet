import { describe, expect, test } from 'vitest'
import { createEmptySheet } from './factory'
import { parseSheet, type CharacterSheet } from './sheet'

const ids = () => {
  let n = 0
  return () => `id-${++n}`
}
const empty = () => createEmptySheet({ name: 'Teste' }, ids())
const meta = { rules: '2024', origin: null } as const

const feature: CharacterSheet['features'][number] = {
  id: 'f1', name: 'Habilidade', source: 'class', sourceDetail: 'Mago 1', cost: 'action', resourceId: null, description: '', meta,
}
const attack: CharacterSheet['attacks'][number] = {
  id: 'a1', name: 'Ataque', kind: 'ranged', range: { type: 'distance', meters: 24, longMeters: 96 }, mode: 'attack',
  ability: 'dex', proficient: true, bonus: 0, targetSave: 'wis', attackOverride: null, dcOverride: null,
  damage: [{ dice: '1d8', addAbility: true, bonus: 0, type: 'perfurante' }], properties: '', description: '', meta,
}
const spell: CharacterSheet['spellcasting']['spells'][number] = {
  id: 's1', name: 'Magia', level: 1, school: 'Evocação', classId: null, castingTime: 'Ação',
  range: { type: 'text', text: 'Toque' }, target: '', duration: '', components: { v: true, s: false, m: false, material: '' },
  concentration: false, ritual: false, prepared: false, alwaysPrepared: false, resolution: 'none', targetSave: 'dex',
  effect: '', description: '', meta,
}
const itemBase = { id: 'i1', name: 'Item', quantity: 1, weightKg: 2.5, value: { amount: 1.5, coin: 'gp' as const }, equipped: false, requiresAttunement: false, attuned: false, description: '', meta }

/** ficha com um registro de cada tipo, para pegar erro em qualquer schema */
function full(): CharacterSheet {
  const sheet = empty()
  return {
    ...sheet,
    attacks: [attack],
    features: [feature],
    resources: [{ id: 'r1', name: 'Recurso', total: 2, used: 1, recover: 'short' }],
    mastery: { items: [{ id: 'm1', weapon: 'Adaga', property: 'x' }], max: 2 },
    spellcasting: { ...sheet.spellcasting, pact: { level: 1, total: 2, used: 0 }, spells: [spell] },
    inventory: {
      ...sheet.inventory,
      capacityOverride: 0,
      items: [
        { ...itemBase, type: 'weapon', damage: '1d4', properties: 'leve' },
        { ...itemBase, id: 'i2', type: 'armor', category: 'light', baseAc: 11 },
        { ...itemBase, id: 'i3', type: 'shield', acBonus: 2 },
        { ...itemBase, id: 'i4', type: 'gear' },
        { ...itemBase, id: 'i5', type: 'consumable' },
        { ...itemBase, id: 'i6', type: 'tool' },
      ],
    },
    story: { ...sheet.story, notes: [{ id: 'n1', categoryId: 'id-x', title: 'Nota', text: '' }] },
    traits: {
      ...sheet.traits,
      conditions: ['poisoned'],
      senses: [{ id: 'v1', name: 'Visão no escuro', rangeM: 18 }, { id: 'v2', name: 'Outro', rangeM: null }],
      tools: [{ id: 't1', name: 'Ferramenta', ability: 'int', level: 2, bonus: 0, override: null }],
    },
  }
}

/** troca um valor pelo caminho "a.0.b", numa cópia da ficha */
function withValue(path: string, value: unknown): unknown {
  const copy = structuredClone(full()) as unknown as Record<string, unknown>
  const keys = path.split('.')
  const last = keys.pop() as string
  const target = keys.reduce((node, key) => node[key] as Record<string, unknown>, copy)
  target[last] = value
  return copy
}
const pathsOf = (data: unknown) => {
  const result = parseSheet(data)
  return result.ok ? [] : result.issues.map((issue) => issue.path)
}

describe('createEmptySheet', () => {
  test('cria uma ficha válida', () => {
    expect(parseSheet(empty()).ok).toBe(true)
  })

  test('começa com atributos 10, uma classe de nível 1 e unidades métricas', () => {
    const sheet = empty()
    expect(Object.values(sheet.abilities).map((a) => a.base)).toEqual([10, 10, 10, 10, 10, 10])
    expect(sheet.identity.classes).toEqual([
      { id: 'id-1', name: '', subclass: '', level: 1, rules: '2024', hitDie: 8, hitDiceTotal: null, hitDiceUsed: 0, casting: null },
    ])
    expect(sheet.settings).toEqual({ distanceUnit: 'm', weightUnit: 'kg', defaultRules: '2024', showStandardActions: true })
    expect(sheet.combat.speed.walk).toBe(9)
    expect(sheet.combat.hp).toEqual({ max: 0, current: 0, temp: 0 })
  })

  test('cria as cinco categorias de anotação, com identificadores distintos', () => {
    const categories = empty().story.noteCategories
    expect(categories.map((c) => c.name)).toEqual(['Geral', 'Missões', 'Aliados', 'Inimigos', 'Organizações'])
    expect(new Set(categories.map((c) => c.id)).size).toBe(5)
  })

  test('dá a cada perícia o atributo padrão', () => {
    const { skills } = empty()
    expect(Object.keys(skills)).toHaveLength(18)
    expect([skills.arcana.ability, skills.athletics.ability, skills.perception.ability, skills.stealth.ability]).toEqual(['int', 'str', 'wis', 'dex'])
  })

  test('usa o que veio do formulário de criação', () => {
    const sheet = createEmptySheet(
      { name: 'Teste', className: 'Mago', level: 3, rules: '2014', species: 'Humano', background: 'Sábio', abilities: { int: 18 } },
      ids(),
    )
    expect(sheet.identity).toMatchObject({ name: 'Teste', species: 'Humano', background: 'Sábio', speciesRules: '2014' })
    expect(sheet.identity.classes[0]).toMatchObject({ name: 'Mago', level: 3, rules: '2014' })
    expect(sheet.settings.defaultRules).toBe('2014')
    expect([sheet.abilities.int.base, sheet.abilities.str.base]).toEqual([18, 10])
  })

  test('gera identificadores sozinho', () => {
    const sheet = createEmptySheet({ name: 'Teste' })
    expect(sheet.identity.classes[0]?.id).toMatch(/^[0-9a-f-]{36}$/)
  })

  test.each([
    { name: '  ' },
    { name: 'Teste', level: 0 },
    { name: 'Teste', level: 21 },
    { name: 'Teste', level: 2.5 },
    { name: 'Teste', abilities: { str: 31 } },
  ])('nunca devolve ficha inválida: %j', (input) => {
    expect(() => createEmptySheet(input, ids())).toThrow()
  })
})

describe('parseSheet', () => {
  test('aceita uma ficha com um registro de cada tipo', () => {
    expect(parseSheet(full())).toEqual({ ok: true, sheet: full() })
  })

  test('não perde nada na ida e volta por JSON', () => {
    expect(parseSheet(JSON.parse(JSON.stringify(full())))).toEqual({ ok: true, sheet: full() })
  })

  test('recusa o que não é ficha', () => {
    expect(parseSheet(null).ok).toBe(false)
    expect(parseSheet('ficha').ok).toBe(false)
  })

  test('recusa outra versão do formato', () => {
    expect(pathsOf(withValue('schemaVersion', 2))).toEqual(['schemaVersion'])
  })

  test.each(['identity.extra', 'skills.arcana.extra', 'inventory.items.3.extra', 'spellcasting.spells.0.components.extra'])(
    'recusa campo desconhecido em vez de descartá-lo: %s',
    (path) => {
      expect(parseSheet(withValue(path, 'x')).ok).toBe(false)
    },
  )

  test.each(['abilities.str', 'skills.arcana', 'spellcasting.slots.9', 'inventory.coins.pp', 'story.about.faith'])(
    'recusa registro sem a chave %s',
    (path) => {
      expect(pathsOf(withValue(path, undefined))).toContain(path)
    },
  )

  test.each([
    'identity.classes',
    'attacks',
    'features',
    'resources',
    'mastery.items',
    'spellcasting.spells',
    'inventory.items',
    'story.noteCategories',
    'story.notes',
    'traits.senses',
    'traits.tools',
  ])('recusa identificador repetido em %s', (path) => {
    const sheet = full()
    const list = path.split('.').reduce((node, key) => (node as Record<string, unknown>)[key], sheet as unknown) as { id: string }[]
    list.push({ ...list[0]! })
    expect(pathsOf(sheet)).toEqual([`${path}.${list.length - 1}.id`])
  })

  test('aceita ficha sem classe', () => {
    expect(parseSheet(withValue('identity.classes', [])).ok).toBe(true)
  })

  test('aceita referência que não existe', () => {
    expect(parseSheet(withValue('features.0.resourceId', 'nao-existe')).ok).toBe(true)
    expect(parseSheet(withValue('spellcasting.spells.0.classId', 'nao-existe')).ok).toBe(true)
    expect(parseSheet(withValue('story.notes.0.categoryId', 'nao-existe')).ok).toBe(true)
  })

  test('grava condições pelo código em inglês', () => {
    const conditions = [
      'blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'incapacitated', 'invisible',
      'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'unconscious',
    ]
    expect(parseSheet(withValue('traits.conditions', conditions)).ok).toBe(true)
  })

  test.each(['Envenenado', 'exhaustion'])('recusa a condição %s: texto de tela e exaustão ficam fora da lista', (condition) => {
    expect(pathsOf(withValue('traits.conditions', [condition]))).toEqual(['traits.conditions.0'])
  })

  test('guarda as observações de conjuração', () => {
    expect(empty().spellcasting.notes).toBe('')
    expect(pathsOf(withValue('spellcasting.notes', undefined))).toEqual(['spellcasting.notes'])
  })

  test('aceita valor manual zero', () => {
    expect(parseSheet(withValue('skills.arcana.override', 0)).ok).toBe(true)
  })

  test('aceita conjuração marcada na classe', () => {
    const casting = { ability: 'int', dcOverride: null, attackOverride: 7, maxPrepared: null }
    expect(parseSheet(withValue('identity.classes.0.casting', casting)).ok).toBe(true)
  })

  test.each([
    ['identity.name', '   '],
    ['identity.classes.0.level', 21],
    ['identity.classes.0.hitDie', 7],
    ['abilities.str.base', 31],
    ['abilities.str.override', 1.5],
    ['skills.arcana.level', 3],
    ['combat.hp.current', -1],
    ['combat.deathSaves.failures', 4],
    ['combat.speed.walk', -1],
    ['attacks.0.name', ''],
    ['attacks.0.range', '24 m'],
    ['spellcasting.spells.0.range.text', ''],
    ['features.0.cost', 'free-action'],
    ['resources.0.total', 0],
    ['spellcasting.spells.0.level', 10],
    ['spellcasting.slots.1.total', 10],
    ['inventory.coins.gp', -1],
    ['inventory.items.0.quantity', 1.5],
    ['inventory.items.1.baseAc', undefined],
    ['inventory.capacityOverride', -1],
    ['story.noteCategories.0.name', ''],
    ['traits.exhaustion', 7],
    ['traits.tools.0.bonus', undefined],
    ['traits.tools.0.override', 1.5],
    ['settings.distanceUnit', 'km'],
  ])('recusa %s = %j e aponta o campo', (path, value) => {
    expect(pathsOf(withValue(path, value))).toContain(path)
  })
})
