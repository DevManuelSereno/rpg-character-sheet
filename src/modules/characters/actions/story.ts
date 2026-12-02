import type { CharacterSheet } from '../schema/sheet'
import type { ABOUT_FIELDS } from '../schema/story'
import { upsert, without } from './records'

type Story = CharacterSheet['story']
export type Note = Story['notes'][number]
export type Category = Story['noteCategories'][number]
export type AboutField = (typeof ABOUT_FIELDS)[number]

const withStory = (sheet: CharacterSheet, change: Partial<Story>): CharacterSheet => ({
  ...sheet,
  story: { ...sheet.story, ...change },
})

// Os registros novos nascem sem título ou nome: só entram na ficha depois que o formulário o exige.

export const newNote = (id: string, categoryId: string): Note => ({ id, categoryId, title: '', text: '' })

export const newCategory = (id: string): Category => ({ id, name: '' })

export const notesIn = (sheet: CharacterSheet, categoryId: string): Note[] =>
  sheet.story.notes.filter((note) => note.categoryId === categoryId)

export const saveNote = (sheet: CharacterSheet, note: Note): CharacterSheet =>
  withStory(sheet, { notes: upsert(sheet.story.notes, note) })

export const removeNote = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withStory(sheet, { notes: without(sheet.story.notes, id) })

/** nova entra no fim; renomear mantém a posição */
export const saveCategory = (sheet: CharacterSheet, category: Category): CharacterSheet =>
  withStory(sheet, { noteCategories: upsert(sheet.story.noteCategories, category) })

/** a posição conta de 1 e é aparada ao que existe */
export function moveCategory(sheet: CharacterSheet, id: string, position: number): CharacterSheet {
  const categories = sheet.story.noteCategories
  const moving = categories.find((category) => category.id === id)
  if (!moving) return sheet
  const rest = without(categories, id)
  const at = Math.min(Math.max(position, 1), categories.length) - 1
  return withStory(sheet, { noteCategories: [...rest.slice(0, at), moving, ...rest.slice(at)] })
}

/** as anotações vão junto: nenhuma fica sem categoria */
export const removeCategory = (sheet: CharacterSheet, id: string): CharacterSheet =>
  withStory(sheet, {
    noteCategories: without(sheet.story.noteCategories, id),
    notes: sheet.story.notes.filter((note) => note.categoryId !== id),
  })

/** grava só os campos passados */
export const setAbout = (sheet: CharacterSheet, values: Partial<Record<AboutField, string>>): CharacterSheet =>
  withStory(sheet, { about: { ...sheet.story.about, ...values } })
