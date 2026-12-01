import type { CombatSection } from '../../labels'

export type SectionId = CombatSection | 'mastery'

/** o que a aba Combate entrega a cada lista */
export type ListControls = {
  /** a chave do editor aberto, se houver */
  editing: string | null
  searching: boolean
  row: (id: string) => { expanded: boolean; onToggle: () => void }
  open: (key: string, section: SectionId) => void
  /** fecha o editor e leva o foco ao elemento indicado */
  done: (focusId: string, section: SectionId) => void
}
