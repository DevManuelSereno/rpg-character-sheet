'use client'

import { Pencil } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Button } from '../../../../components/ui/button'
import { IconButton } from '../../../../components/ui/icon-button'
import { Panel } from '../../../../components/ui/panel'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { useEditor } from '../../state/editor-provider'

type Props = {
  title: string
  name: 'proficiencies' | 'defenses' | 'senses'
  children: (editing: boolean) => ReactNode
}

/**
 * Um painel que o lápis põe em edição. O que muda é salvo na hora; "Concluir" e Esc só fecham, e esperam
 * se houver um campo `data-blocks-close` inválido ou um texto recusado ao sair dele.
 */
export function EditablePanel({ title, name, children }: Props) {
  const editor = useEditor()
  const focusLater = useFocusTarget()
  const body = useRef<HTMLDivElement>(null)
  const key = `panel:${name}`
  const editing = editor.slot.key === key
  const pencil = `edit-${name}`

  function finish() {
    // sair do campo grava o que está digitado nele, antes de fechar
    const active = document.activeElement
    if (active instanceof HTMLElement && body.current?.contains(active)) active.blur()
    const invalid = body.current?.querySelector<HTMLElement>(
      '[data-blocks-close][aria-invalid="true"], [data-refused]',
    )
    if (invalid) return invalid.focus()
    focusLater(pencil)
    editor.close()
  }

  return (
    <Panel
      title={title}
      aside={
        !editing && (
          <IconButton id={pencil} aria-label={`Editar ${title.toLowerCase()}`} onClick={() => editor.open(key)}>
            <Pencil className="size-4" aria-hidden="true" />
          </IconButton>
        )
      }
    >
      <div
        ref={body}
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (!editing || event.key !== 'Escape' || event.defaultPrevented) return
          event.preventDefault()
          finish()
        }}
      >
        {children(editing)}
        {editing && (
          // sem isto o campo grava já no apertar do mouse, a lista cresce e o botão sai de baixo do clique
          <Button variant="primary" onMouseDown={(event) => event.preventDefault()} onClick={finish}>
            Concluir
          </Button>
        )}
      </div>
    </Panel>
  )
}
