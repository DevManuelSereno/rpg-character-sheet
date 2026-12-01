'use client'

import { TextArea } from '../../../../components/ui/field'
import { setDefenseDetails } from '../../actions/traits'
import { CONDITION_LABELS, DAMAGE_TYPES, capitalized } from '../../labels'
import { useSheet } from '../../state/sheet-provider'
import { EditablePanel } from './editable-panel'
import { TagList } from './tag-list'

const GROUPS = [
  ['resistances', 'Resistências', 'damage-suggestions'],
  ['vulnerabilities', 'Vulnerabilidades', 'damage-suggestions'],
  ['immunities', 'Imunidades', 'damage-suggestions'],
  ['conditionImmunities', 'Imunidades a condição', 'condition-suggestions'],
] as const

const SUGGESTIONS = {
  'damage-suggestions': DAMAGE_TYPES.filter((type) => type !== 'outro').map(capitalized),
  'condition-suggestions': Object.values(CONDITION_LABELS),
}

export function DefensesPanel() {
  const { sheet, apply } = useSheet()
  const { details } = sheet.traits.defenses

  return (
    <EditablePanel title="Defesas" name="defenses">
      {(editing) => (
        <>
          {GROUPS.map(([list, label, suggestions], index) => (
            <TagList
              key={list}
              list={list}
              label={label}
              editing={editing}
              suggestions={suggestions}
              autoFocus={index === 0}
            />
          ))}
          {editing ? (
            <TextArea
              label="Detalhes"
              value={details}
              onChange={(event) => apply((current) => setDefenseDetails(current, event.target.value))}
            />
          ) : (
            details && <p className="text-data whitespace-pre-wrap">{details}</p>
          )}
          {editing &&
            Object.entries(SUGGESTIONS).map(([id, options]) => (
              <datalist key={id} id={id}>
                {options.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            ))}
        </>
      )}
    </EditablePanel>
  )
}
