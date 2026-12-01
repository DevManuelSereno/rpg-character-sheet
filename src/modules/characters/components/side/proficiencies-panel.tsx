'use client'

import { EditablePanel } from './editable-panel'
import { TagList } from './tag-list'

const GROUPS = [
  ['weapons', 'Armas'],
  ['armor', 'Armaduras'],
  ['languages', 'Idiomas'],
  ['other', 'Outras'],
] as const

export function ProficienciesPanel() {
  return (
    <EditablePanel title="Proficiências e idiomas" name="proficiencies">
      {(editing) =>
        GROUPS.map(([list, label], index) => (
          <TagList key={list} list={list} label={label} editing={editing} autoFocus={index === 0} />
        ))
      }
    </EditablePanel>
  )
}
