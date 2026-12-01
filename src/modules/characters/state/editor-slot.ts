/** qual editor está aberto na ficha: no máximo um */
export type EditorState = { key: string | null; dirty: boolean; blocked: boolean }

export type EditorEvent =
  | { type: 'open'; key: string }
  | { type: 'change' }
  /** mudar de tela: fecha o que não mexeu, barra o que mexeu */
  | { type: 'leave' }
  /** salvar ou cancelar */
  | { type: 'close' }

export const CLOSED_EDITOR: EditorState = { key: null, dirty: false, blocked: false }

export function editorReducer(state: EditorState, event: EditorEvent): EditorState {
  switch (event.type) {
    case 'open':
      if (state.key === event.key) return state
      if (state.dirty) return { ...state, blocked: true }
      return { key: event.key, dirty: false, blocked: false }
    case 'change':
      return state.key === null ? state : { ...state, dirty: true, blocked: false }
    case 'leave':
      return state.dirty ? { ...state, blocked: true } : CLOSED_EDITOR
    case 'close':
      return CLOSED_EDITOR
  }
}
