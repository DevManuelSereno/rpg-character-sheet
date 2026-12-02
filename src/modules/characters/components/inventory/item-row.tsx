import { Check } from 'lucide-react'
import { ListRow } from '../../../../components/ui/list-row'
import { NumberField } from '../../../../components/ui/number-field'
import { itemTotals } from '../../calc/inventory'
import { formatWeight } from '../../calc/units'
import { EQUIPPABLE } from '../../forms/item'
import { parseAmount } from '../../forms/numbers'
import { ARMOR_CATEGORY_LABELS, COIN_LABELS, ITEM_TYPE_LABELS } from '../../labels'
import type { Item } from '../../schema/inventory'
import type { WeightUnit } from '../../schema/sheet'
import { formatModifier } from '../../calc/units'

/** o detalhe só ganha coluna quando o centro é largo */
export const ITEM_COLUMNS =
  'grid-cols-[minmax(0,1fr)_80px_90px_16px] @min-[900px]:grid-cols-[minmax(0,1fr)_170px_80px_100px_16px]'

const number = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
export const formatValue = ({ amount, coin }: Item['value']) => `${number(amount)} ${COIN_LABELS[coin].short}`

function detail(item: Item): string {
  if (item.type === 'weapon') return item.damage
  if (item.type === 'armor') return `CA ${item.baseAc}, ${ARMOR_CATEGORY_LABELS[item.category].toLowerCase()}`
  if (item.type === 'shield') return `CA ${formatModifier(item.acBonus)}`
  return ''
}

function facts(item: Item, unit: WeightUnit): [string, string][] {
  const own: [string, string][] =
    item.type === 'weapon'
      ? [['Dano', item.damage], ['Propriedades', item.properties]]
      : item.type === 'armor'
        ? [['Categoria', ARMOR_CATEGORY_LABELS[item.category]], ['CA base', String(item.baseAc)]]
        : item.type === 'shield'
          ? [['Bônus de CA', formatModifier(item.acBonus)]]
          : []
  return [
    ...own,
    ['Peso por unidade', formatWeight(item.weightKg, unit)],
    ['Valor por unidade', formatValue(item.value)],
    ['Regras', item.meta.rules],
  ]
}

type Props = {
  item: Item
  unit: WeightUnit
  expanded: boolean
  onToggle: () => void
  onEdit: () => void
  onEquip: (on: boolean) => void
  onQuantity: (quantity: number) => void
}

export function ItemRow({ item, unit, expanded, onToggle, onEdit, onEquip, onQuantity }: Props) {
  const totals = itemTotals(item)

  return (
    <ListRow
      expanded={expanded}
      onToggle={onToggle}
      columns={ITEM_COLUMNS}
      edit={{ id: `edit-item-${item.id}`, label: `Editar ${item.name}`, onClick: onEdit }}
      lead={
        EQUIPPABLE.includes(item.type) ? (
          <button
            type="button"
            aria-pressed={item.equipped}
            aria-label={`Equipado: ${item.name}`}
            title={item.equipped ? 'Equipado' : 'Não equipado'}
            onClick={() => onEquip(!item.equipped)}
            className="grid size-6 place-items-center rounded-sm border border-border-control bg-surface-raised text-title transition hover:border-title aria-pressed:border-title"
          >
            {item.equipped && <Check className="size-4" aria-hidden="true" />}
          </button>
        ) : (
          <span className="block size-6" aria-hidden="true" />
        )
      }
      side={
        <NumberField
          label={`Quantidade de ${item.name}`}
          value={item.quantity}
          min={0}
          max={null}
          parse={parseAmount}
          onChange={onQuantity}
        />
      }
      description={
        <>
          <dl className="mb-2 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2">
            {facts(item, unit).map(([term, value]) => (
              <div key={term}>
                <dt className="text-label">{term}</dt>
                <dd className="text-data text-text">{value || '—'}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-[75ch] whitespace-pre-wrap">{item.description || 'Sem descrição.'}</p>
        </>
      }
    >
      <span className="min-w-0 font-semibold break-words">
        {item.name}
        {item.attuned && (
          <span className="ml-2 rounded-full border border-border px-2 text-label font-normal text-text-muted">
            sintonizado
          </span>
        )}
        <span className="block text-label font-normal text-text-muted">{ITEM_TYPE_LABELS[item.type]}</span>
      </span>
      <span className="hidden min-w-0 break-words @min-[900px]:block">{detail(item)}</span>
      <span>{formatWeight(totals.weightKg, unit)}</span>
      <span>{formatValue(totals.value)}</span>
    </ListRow>
  )
}
