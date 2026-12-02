import { describe, expect, test } from 'vitest'
import { zumber } from '../fixtures/zumber'
import {
  moveCategory, newCategory, newNote, notesIn, removeCategory, removeNote, saveCategory, saveNote, setAbout,
} from './story'

const sheet = () => {
  const base = zumber()
  base.story.noteCategories = [
    { id: 'a', name: 'Geral' }, { id: 'b', name: 'Missões' }, { id: 'c', name: 'Aliados' },
  ]
  base.story.notes = [
    { id: 'n1', categoryId: 'a', title: 'Um', text: '' },
    { id: 'n2', categoryId: 'b', title: 'Dois', text: '' },
    { id: 'n3', categoryId: 'b', title: 'Três', text: '' },
  ]
  return base
}
const names = (s: ReturnType<typeof sheet>) => s.story.noteCategories.map((category) => category.id)

describe('anotações', () => {
  test('nasce sem título, na categoria pedida', () => {
    expect(newNote('n', 'b')).toEqual({ id: 'n', categoryId: 'b', title: '', text: '' })
  })

  test('nova entra no fim, existente é trocada no lugar e mudar a categoria a move', () => {
    const added = saveNote(sheet(), { ...newNote('n4', 'a'), title: 'Quatro' })
    expect(added.story.notes.map((note) => note.id)).toEqual(['n1', 'n2', 'n3', 'n4'])

    const moved = saveNote(added, { id: 'n2', categoryId: 'c', title: 'Dois', text: 'x' })
    expect(moved.story.notes.map((note) => note.id)).toEqual(['n1', 'n2', 'n3', 'n4'])
    expect(notesIn(moved, 'c').map((note) => note.id)).toEqual(['n2'])
  })

  test('remover tira só a anotação pedida, sem alterar a ficha recebida', () => {
    const base = sheet()
    const copy = structuredClone(base)
    expect(removeNote(base, 'n2').story.notes.map((note) => note.id)).toEqual(['n1', 'n3'])
    expect(base).toEqual(copy)
  })
})

describe('categorias', () => {
  test('nasce sem nome e entra no fim', () => {
    expect(newCategory('d')).toEqual({ id: 'd', name: '' })
    expect(names(saveCategory(sheet(), { id: 'd', name: 'Inimigos' }))).toEqual(['a', 'b', 'c', 'd'])
  })

  test('renomear não muda a posição', () => {
    const renamed = saveCategory(sheet(), { id: 'b', name: 'Missões ativas' })
    expect(names(renamed)).toEqual(['a', 'b', 'c'])
    expect(renamed.story.noteCategories[1]!.name).toBe('Missões ativas')
  })

  test.each([
    ['a', 3, ['b', 'c', 'a']],
    ['c', 1, ['c', 'a', 'b']],
    ['b', 2, ['a', 'b', 'c']],
    ['a', 99, ['b', 'c', 'a']],
    ['c', 0, ['c', 'a', 'b']],
  ])('mover %s para a posição %d', (id, position, expected) => {
    expect(names(moveCategory(sheet(), id, position))).toEqual(expected)
  })

  test('mover uma categoria que não existe não muda nada', () => {
    expect(moveCategory(sheet(), 'z', 1)).toEqual(sheet())
  })

  test('remover leva as anotações dela e nenhuma fica sem categoria', () => {
    expect(notesIn(sheet(), 'b')).toHaveLength(2)
    const removed = removeCategory(sheet(), 'b')
    expect(names(removed)).toEqual(['a', 'c'])
    expect(removed.story.notes.map((note) => note.id)).toEqual(['n1'])
  })
})

describe('sobre', () => {
  test('grava só os campos passados', () => {
    const base = sheet()
    base.story.about.backstory = 'Nasceu longe.'
    const changed = setAbout(base, { eyes: 'Verdes', age: '27' })
    expect(changed.story.about).toMatchObject({ eyes: 'Verdes', age: '27', backstory: 'Nasceu longe.' })
    expect(base.story.about.eyes).not.toBe('Verdes')
  })
})
