import { EmptyState } from '../../../../components/ui/empty-state'
import { Panel } from '../../../../components/ui/panel'
import { Tags } from '../../../../components/ui/tags'
import { CONDITION_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'

export function ConditionsPanel({ sheet }: { sheet: CharacterSheet }) {
  const { conditions, exhaustion } = sheet.traits
  const items = [
    ...conditions.map((condition) => CONDITION_LABELS[condition]),
    ...(exhaustion > 0 ? [`Exaustão ${exhaustion}`] : []),
  ]

  return (
    <Panel title="Condições">
      {items.length === 0 ? <EmptyState>Nenhuma condição.</EmptyState> : <Tags items={items} />}
    </Panel>
  )
}
