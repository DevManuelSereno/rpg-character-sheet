import { EmptyState } from '../../../../components/ui/empty-state'
import { Panel } from '../../../../components/ui/panel'
import { Pips } from '../../../../components/ui/pips'
import { remaining } from '../../calc/derived'
import { RECOVER_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'

export function ResourcesPanel({ sheet }: { sheet: CharacterSheet }) {
  return (
    <Panel title="Recursos">
      {sheet.resources.length === 0 ? (
        <EmptyState>Nenhum recurso. Os usos limitados aparecem aqui.</EmptyState>
      ) : (
        <ul>
          {sheet.resources.map((resource) => (
            <li key={resource.id} className="border-b border-border-soft py-2 first:pt-0 last:border-b-0 last:pb-0">
              <p className="text-data break-words">{resource.name}</p>
              <Pips total={resource.total} available={remaining(resource.total, resource.used)} />
              <p className="text-label text-text-muted">{RECOVER_LABELS[resource.recover]}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
