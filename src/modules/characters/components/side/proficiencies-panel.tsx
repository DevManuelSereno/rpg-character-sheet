import { Panel } from '../../../../components/ui/panel'
import { TagGroup } from '../../../../components/ui/tags'
import type { CharacterSheet } from '../../schema/sheet'

const GROUPS = [
  ['weapons', 'Armas'],
  ['armor', 'Armaduras'],
  ['languages', 'Idiomas'],
  ['other', 'Outras'],
] as const

export function ProficienciesPanel({ sheet }: { sheet: CharacterSheet }) {
  return (
    <Panel title="Proficiências e idiomas">
      <div className="flex flex-col gap-3">
        {GROUPS.map(([key, label]) => (
          <TagGroup key={key} label={label} items={sheet.traits.proficiencies[key]} />
        ))}
      </div>
    </Panel>
  )
}
