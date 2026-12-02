import { ListRow } from '../../../../components/ui/list-row'
import { Pips } from '../../../../components/ui/pips'
import { spendUse } from '../../actions/rest'
import { remaining } from '../../calc/derived'
import { COST_LABELS, RECOVER_LABELS, SOURCE_LABELS } from '../../labels'
import type { Feature } from '../../schema/combat'
import { useSheet } from '../../state/sheet-provider'

type Props = { feature: Feature; expanded: boolean; onToggle: () => void; onEdit: () => void }

/** a habilidade na aba Características: a origem sob o nome e, se gasta ação, o custo */
export function FeatureLine({ feature, expanded, onToggle, onEdit }: Props) {
  const { sheet, apply } = useSheet()
  // uma referência a recurso que não existe conta como nenhum
  const resource = sheet.resources.find((candidate) => candidate.id === feature.resourceId)

  return (
    <ListRow
      expanded={expanded}
      onToggle={onToggle}
      columns="grid-cols-[minmax(0,1fr)_auto_16px]"
      edit={{ id: `edit-trait-${feature.id}`, label: `Editar ${feature.name}`, onClick: onEdit }}
      side={
        resource && (
          <div className="max-w-40 shrink-0">
            {/* o mesmo contador da coluna de recursos */}
            <Pips
              label={resource.name}
              total={resource.total}
              filled={remaining(resource.total, resource.used)}
              words={{ filled: 'disponível, gastar', empty: 'gasto, recuperar' }}
              onToggle={(available) => apply((current) => spendUse(current, resource.id, available ? 1 : -1))}
            />
          </div>
        )
      }
      description={
        <>
          <p className="max-w-[75ch] whitespace-pre-wrap">{feature.description || 'Sem descrição.'}</p>
          <p className="mt-2 text-label">Regras {feature.meta.rules}</p>
        </>
      }
    >
      <span className="min-w-0 font-semibold break-words">
        {feature.name}
        <span className="block text-label font-normal text-text-muted">
          {feature.sourceDetail.trim() || SOURCE_LABELS[feature.source]}
          {resource && ` · usa ${resource.name}, ${RECOVER_LABELS[resource.recover].toLowerCase()}`}
        </span>
      </span>
      {feature.cost === 'none' ? (
        <span aria-hidden="true" />
      ) : (
        <span className="rounded-full border border-border bg-surface-raised px-3 py-1 text-label">
          {COST_LABELS[feature.cost]}
        </span>
      )}
    </ListRow>
  )
}
