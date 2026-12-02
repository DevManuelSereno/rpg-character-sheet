'use client'

import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { EmptyList, EmptyState } from '../../../../components/ui/empty-state'
import { IconButton } from '../../../../components/ui/icon-button'
import { ListRow } from '../../../../components/ui/list-row'
import { Section } from '../../../../components/ui/section'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { newCategory, newNote, notesIn } from '../../actions/story'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { Draft } from '../sheet/draft'
import { CategoryEditor, NoteEditor } from './note-editors'

export function NotesTab() {
  const { sheet } = useSheet()
  const editor = useEditor()
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set())
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const focusLater = useFocusTarget()

  const key = editor.slot.key ?? ''
  const [kind, id, draftCategory] = key.split(':')
  const categories = sheet.story.noteCategories
  /** a categoria em que o editor aberto está, para a seção não ficar recolhida em cima dele */
  const editingCategory =
    kind === 'note'
      ? id === 'new' ? draftCategory : sheet.story.notes.find((note) => note.id === id)?.categoryId
      : kind === 'category' ? id : undefined

  function open(next: string) {
    if (!editor.open(next)) return
    setClosed(new Set())
  }

  function done(focusId: string) {
    editor.close()
    focusLater(focusId)
  }

  const flip = (set: ReadonlySet<string>, item: string) => {
    const next = new Set(set)
    if (!next.delete(item)) next.add(item)
    return next
  }

  return (
    <div>
      {categories.length === 0 && key !== 'category:new' && (
        <EmptyState>
          <span className="block p-4">Nenhuma categoria. Crie uma para começar a anotar.</span>
        </EmptyState>
      )}

      {categories.map((category) => {
        const notes = notesIn(sheet, category.id)
        const draftKey = `note:new:${category.id}`
        const isDraft = key === draftKey

        return (
          <Section
            key={category.id}
            title={category.name}
            count={notes.length}
            open={editingCategory === category.id || !closed.has(category.id)}
            onToggle={() => {
              if (editingCategory === category.id && !editor.leave()) return
              setClosed((current) => flip(current, category.id))
            }}
            add={{ id: `add-note-${category.id}`, label: `Adicionar anotação em ${category.name}`, onClick: () => open(draftKey) }}
            extra={
              <IconButton
                id={`edit-category-${category.id}`}
                aria-label={`Editar a categoria ${category.name}`}
                className="self-center"
                onClick={() => open(`category:${category.id}`)}
              >
                <Pencil className="size-4" aria-hidden="true" />
              </IconButton>
            }
          >
            {key === `category:${category.id}` && <CategoryEditor base={category} isNew={false} onDone={done} />}

            {isDraft && (
              <Draft create={() => newNote(newId(), category.id)}>
                {(draft) => <NoteEditor base={draft} isNew onDone={done} />}
              </Draft>
            )}

            <ul>
              {notes.map((note) =>
                key === `note:${note.id}` ? (
                  <li key={note.id}>
                    <NoteEditor base={note} isNew={false} onDone={done} />
                  </li>
                ) : (
                  <ListRow
                    key={note.id}
                    expanded={expanded.has(note.id)}
                    onToggle={() => setExpanded((current) => flip(current, note.id))}
                    columns="grid-cols-[minmax(0,1fr)_16px]"
                    edit={{ id: `edit-note-${note.id}`, label: `Editar ${note.title}`, onClick: () => open(`note:${note.id}`) }}
                    description={<p className="max-w-[75ch] whitespace-pre-wrap">{note.text || 'Sem texto.'}</p>}
                  >
                    <span className="min-w-0 font-semibold break-words">{note.title}</span>
                  </ListRow>
                ),
              )}
            </ul>

            {notes.length === 0 && !isDraft && (
              <EmptyList action="Anotar" onAction={() => open(draftKey)}>
                Nenhuma anotação.
              </EmptyList>
            )}
          </Section>
        )
      })}

      {key === 'category:new' && (
        <Draft create={() => newCategory(newId())}>{(draft) => <CategoryEditor base={draft} isNew onDone={done} />}</Draft>
      )}

      <div className="px-4 py-3">
        <Button id="new-category" onClick={() => open('category:new')}>
          <Plus className="size-4" aria-hidden="true" />
          Nova categoria
        </Button>
      </div>
    </div>
  )
}
