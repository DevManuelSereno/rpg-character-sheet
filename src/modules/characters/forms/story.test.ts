import { describe, expect, test } from 'vitest'
import { parseCategoryForm, parseNoteForm } from './story'

const note = { id: 'n1', categoryId: 'a', title: 'Um', text: 'x' }

describe('formulário da anotação', () => {
  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseNoteForm({ title: 'Um', categoryId: 'a', text: 'x' }, note, ['a', 'b'])).toEqual({ ok: true, value: note })
  })

  test('troca a categoria e o texto', () => {
    expect(parseNoteForm({ title: 'Um', categoryId: 'b', text: 'y' }, note, ['a', 'b'])).toMatchObject({
      ok: true, value: { categoryId: 'b', text: 'y' },
    })
  })

  test('exige o título e uma categoria que exista', () => {
    const result = parseNoteForm({ title: ' ', categoryId: 'z', text: '' }, note, ['a', 'b'])
    expect(Object.keys(result.ok ? {} : result.errors)).toEqual(['title', 'categoryId'])
  })
})

describe('formulário da categoria', () => {
  test('lê o nome e a posição', () => {
    expect(parseCategoryForm({ name: 'Aliados', position: '2' }, 3)).toEqual({ ok: true, value: { name: 'Aliados', position: 2 } })
  })

  test('exige o nome e uma posição de 1 até o total', () => {
    expect(Object.keys(parseCategoryForm({ name: ' ', position: '4' }, 3).ok ? {} : (parseCategoryForm({ name: ' ', position: '4' }, 3) as { errors: object }).errors)).toEqual(['name', 'position'])
    expect(parseCategoryForm({ name: 'A', position: '0' }, 3).ok).toBe(false)
    expect(parseCategoryForm({ name: 'A', position: 'x' }, 3).ok).toBe(false)
  })
})
