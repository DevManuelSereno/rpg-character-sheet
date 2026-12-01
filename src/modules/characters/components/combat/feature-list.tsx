import { EmptyList } from '../../../../components/ui/empty-state'
import { newFeature } from '../../actions/records'
import { matchesQuery } from '../../calc/search'
import { COMBAT_SECTIONS, STANDARD_ACTIONS, type CombatCost } from '../../labels'
import { newId } from '../../schema/new-id'
import { useSheet } from '../../state/sheet-provider'
import { FeatureEditor } from './feature-editor'
import { FeatureRow } from './feature-row'
import { Draft } from '../sheet/draft'
import type { ListControls } from './list-controls'

type Props = { cost: CombatCost; query: string; controls: ListControls }

/** as habilidades de um custo: ações, ações bônus, reações ou ações livres */
export function FeatureList({ cost, query, controls }: Props) {
  const { sheet } = useSheet()
  const { editing, searching, row, open, done } = controls
  const section = COMBAT_SECTIONS.find((candidate) => candidate.id === cost)!
  const all = sheet.features.filter((feature) => feature.cost === cost)
  const found = all.filter((feature) => matchesQuery(feature.name, query))
  const draftKey = `feature:new:${cost}`
  const isDraft = editing === draftKey

  return (
    <>
      {cost === 'action' && sheet.settings.showStandardActions && !searching && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border-soft px-4 py-2">
          <span className="text-caption text-text-muted uppercase">Padrão</span>
          <ul className="contents">
            {STANDARD_ACTIONS.map((action) => (
              <li key={action} className="rounded-full border border-border px-3 py-1 text-label">
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isDraft && (
        <Draft create={() => newFeature(newId(), cost, sheet.settings.defaultRules)}>
          {(draft) => <FeatureEditor base={draft} isNew section={cost} onDone={done} />}
        </Draft>
      )}

      <ul>
        {found.map((feature) =>
          editing === `feature:${feature.id}` ? (
            <li key={feature.id}>
              <FeatureEditor base={feature} isNew={false} section={cost} onDone={done} />
            </li>
          ) : (
            <FeatureRow
              key={feature.id}
              feature={feature}
              {...row(feature.id)}
              onEdit={() => open(`feature:${feature.id}`, cost)}
            />
          ),
        )}
      </ul>

      {all.length === 0 && !isDraft && (
        <EmptyList action={section.first} onAction={() => open(draftKey, cost)}>
          {section.empty}
        </EmptyList>
      )}
    </>
  )
}
