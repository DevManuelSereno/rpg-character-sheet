import { Panel } from '../../../../components/ui/panel'
import { TagGroup } from '../../../../components/ui/tags'
import type { CharacterSheet } from '../../schema/sheet'

const GROUPS = [
  ['resistances', 'Resistências'],
  ['vulnerabilities', 'Vulnerabilidades'],
  ['immunities', 'Imunidades'],
  ['conditionImmunities', 'Imunidades a condição'],
] as const

export function DefensesPanel({ sheet }: { sheet: CharacterSheet }) {
  const { defenses } = sheet.traits

  return (
    <Panel title="Defesas">
      <div className="flex flex-col gap-3">
        {GROUPS.map(([key, label]) => (
          <TagGroup key={key} label={label} items={defenses[key]} />
        ))}
        {defenses.details && <p className="text-data whitespace-pre-wrap">{defenses.details}</p>}
      </div>
    </Panel>
  )
}
