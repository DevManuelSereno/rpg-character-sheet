'use client'

import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { CLOSED_EDITOR, editorReducer, type EditorState } from './editor-slot'
import { useSheetSession } from './sheet-provider'

type Editor = {
  slot: EditorState
  /** falso quando há outro editor com alteração */
  open: (key: string) => boolean
  /** antes de mudar de tela: falso quando há alteração por salvar */
  leave: () => boolean
  change: () => void
  close: () => void
}

const EditorContext = createContext<Editor | null>(null)

export function EditorProvider({ children }: { children: ReactNode }) {
  const { session } = useSheetSession()
  const [slot, dispatch] = useReducer(editorReducer, CLOSED_EDITOR)
  const isOpen = slot.key !== null

  useEffect(() => (isOpen ? session.hold() : undefined), [session, isOpen])

  // recarregar ou fechar a aba só pergunta quando algo se perderia: o que não gravou, ou um editor alterado
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      const unsaved = session.flush()
      if (unsaved || slot.dirty) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [session, slot.dirty])

  const editor: Editor = {
    slot,
    open(key) {
      dispatch({ type: 'open', key })
      return !slot.dirty || slot.key === key
    },
    leave() {
      dispatch({ type: 'leave' })
      return !slot.dirty
    },
    change: () => dispatch({ type: 'change' }),
    close: () => dispatch({ type: 'close' }),
  }

  return <EditorContext value={editor}>{children}</EditorContext>
}

export function useEditor() {
  const editor = useContext(EditorContext)
  if (!editor) throw new Error('Falta o EditorProvider')
  return editor
}

/** antes de sair da ficha por dentro do app: espera a gravação; falso quando não se deve sair (editor alterado, ou algo que não gravou) */
export function useLeaveSheet() {
  const { session } = useSheetSession()
  const editor = useEditor()
  return async () => editor.leave() && (await session.flushNow())
}
