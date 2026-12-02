import { describe, expect, test } from 'vitest'
import { newFeature, newResource, saveFeature, saveResource } from '../actions/records'
import { equipItem, newItem, saveItem, setCoin, setItemQuantity, setOtherPossessions, updateCapacity } from '../actions/inventory'
import { shortRest, spendSlot } from '../actions/rest'
import { newSpell, saveSpell, setPact, setPrepared, setSlotTotal, updateCasting } from '../actions/spells'
import { newCategory, newNote, saveCategory, saveNote, setAbout } from '../actions/story'
import { armorClass } from '../calc/defense'
import { attunement, carryingCapacity, totalWeightKg } from '../calc/inventory'
import { spellcasting } from '../calc/spells'
import { createEmptySheet } from '../schema/factory'
import type { CharacterSheet } from '../schema/sheet'
import { loadSheet, serializeSheet } from './storage'

/** um personagem inventado, criado do zero só pelas ações das abas, para provar que tudo cabe no schema e volta igual */
function complexSheet(): CharacterSheet {
  let n = 0
  const id = () => `id-${++n}`
  let sheet = createEmptySheet({ name: 'Personagem de teste', className: 'Mago', level: 5, abilities: { str: 8, dex: 14, int: 18 } }, id)
  const classId = sheet.identity.classes[0]!.id
  sheet = updateCasting(
    { ...sheet, identity: { ...sheet.identity, classes: sheet.identity.classes.map((entry) => ({ ...entry, casting: { ability: 'int', dcOverride: null, attackOverride: null, maxPrepared: 2 } })) } },
    classId,
    { ability: 'int', dcOverride: 15, attackOverride: null, maxPrepared: 2 },
  )

  // inventário: um item de cada tipo, duas armaduras, equipar e sintonizar
  const item = (type: Parameters<typeof newItem>[1], name: string, change: Record<string, unknown> = {}) =>
    saveItem(sheet, { ...newItem(id(), type, '2024'), name, weightKg: 1.5, ...change } as ReturnType<typeof newItem>)
  sheet = item('weapon', 'Adaga', { damage: '1d4 perfurante', properties: 'Leve' })
  sheet = item('armor', 'Couro', { category: 'light', baseAc: 11, equipped: true })
  const malha = newItem('malha', 'armor', '2024')
  sheet = saveItem(sheet, { ...malha, name: 'Malha', category: 'medium', baseAc: 14 } as typeof malha)
  sheet = equipItem(sheet, 'malha', true)
  sheet = item('shield', 'Escudo', { acBonus: 2, equipped: true })
  sheet = item('consumable', 'Poção', { quantity: 3 })
  sheet = item('tool', 'Ferramentas de ladrão')
  sheet = item('gear', 'Anel', { requiresAttunement: true, attuned: true })
  sheet = setItemQuantity(setCoin(sheet, 'gp', 120), sheet.inventory.items[0]!.id, 2)
  sheet = updateCapacity(sheet, { capacityOverride: 40, countCoins: true })
  sheet = setOtherPossessions(sheet, 'Uma dívida de favor.')

  // magias: círculos, preparadas, sempre preparada, truque e pacto
  sheet = setSlotTotal(setSlotTotal(sheet, 1, 4), 2, 3)
  sheet = saveSpell(sheet, { ...newSpell('truque', '2024', classId), name: 'Raio de Gelo', level: 0, prepared: true })
  sheet = saveSpell(sheet, { ...newSpell('a', '2024', classId), name: 'Mísseis', level: 1, resolution: 'save', targetSave: 'dex' })
  sheet = saveSpell(sheet, { ...newSpell('b', '2024', classId), name: 'Escudo Arcano', level: 1, alwaysPrepared: true })
  sheet = saveSpell(sheet, { ...newSpell('c', '2024', null), name: 'Dom de outra origem', level: 2 })
  sheet = setPrepared(sheet, 'a', true)
  sheet = setPact(sheet, { level: 1, total: 2, used: 0 })
  sheet = spendSlot(spendSlot(sheet, 1, 1), 'pact', 1)

  // características e recursos
  sheet = saveResource(sheet, { ...newResource('recurso'), name: 'Recuperação Arcana', total: 1 })
  sheet = saveFeature(sheet, { ...newFeature('f1', 'bonus', '2024'), name: 'Recuperação Arcana', source: 'class', sourceDetail: 'Mago 1', resourceId: 'recurso' })
  sheet = saveFeature(sheet, { ...newFeature('f2', 'none', '2014'), name: 'Visão no escuro', source: 'species' })

  // história
  sheet = saveCategory(sheet, { ...newCategory('cat'), name: 'Segredos' })
  sheet = saveNote(sheet, { ...newNote('nota', 'cat'), title: 'Primeira pista', text: 'Algo escrito.' })
  return setAbout(sheet, { eyes: 'Verdes', backstory: 'Criado do zero.' })
}

describe('personagem complexo', () => {
  test('é uma ficha válida e volta igual depois de gravar e ler', () => {
    const sheet = complexSheet()
    expect(loadSheet(serializeSheet(sheet))).toEqual({ status: 'ok', sheet })
  })

  test('as regras das abas valem juntas', () => {
    const sheet = complexSheet()
    const equipped = sheet.inventory.items.filter((item) => item.equipped).map((item) => item.name)
    expect(equipped.sort()).toEqual(['Escudo', 'Malha'])
    // malha média (14) + Destreza limitada a +2 + escudo +2
    expect(armorClass(sheet).value).toBe(18)
    expect(attunement(sheet)).toMatchObject({ count: 1, over: false })
    expect(carryingCapacity(sheet)).toMatchObject({ value: 40, overridden: true })
    expect(totalWeightKg(sheet)).toBeGreaterThan(0)
    // preparadas: "Mísseis" conta; truque e sempre preparada não
    expect(spellcasting(sheet, sheet.identity.classes[0]!.id)).toMatchObject({ prepared: 1, max: 2, over: false, dc: { value: 15, overridden: true } })
  })

  test('o descanso curto recupera só o pacto', () => {
    const rested = shortRest(complexSheet())
    expect(rested.spellcasting.pact?.used).toBe(0)
    expect(rested.spellcasting.slots['1'].used).toBe(1)
  })
})
