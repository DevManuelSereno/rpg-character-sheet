import type { Category, Note } from '../actions/story'
import { parseAmount } from './numbers'
import { NAME_REQUIRED, parsed, type Parsed } from './parsed'

export type NoteForm = Pick<Note, 'title' | 'categoryId' | 'text'>

export const noteToForm = ({ title, categoryId, text }: Note): NoteForm => ({ title, categoryId, text })

export function parseNoteForm(form: NoteForm, base: Note, categoryIds: string[]): Parsed<Note> {
  const errors: Record<string, string> = {}
  if (!form.title.trim()) errors.title = NAME_REQUIRED
  if (!categoryIds.includes(form.categoryId)) errors.categoryId = 'Escolha uma categoria.'

  return parsed(errors, () => ({ ...base, ...form }))
}

export type CategoryForm = Pick<Category, 'name'> & { position: string }

export function parseCategoryForm(form: CategoryForm, total: number): Parsed<{ name: string; position: number }> {
  const errors: Record<string, string> = {}
  if (!form.name.trim()) errors.name = NAME_REQUIRED
  const position = parseAmount(form.position)
  if (position === null || position < 1 || position > total) errors.position = `Use um número de 1 a ${total}.`

  return parsed(errors, () => ({ name: form.name, position: position! }))
}
