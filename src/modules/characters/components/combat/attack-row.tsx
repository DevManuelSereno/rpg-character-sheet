import { ListRow } from '../../../../components/ui/list-row'
import { attackDc, attackRoll, damageText } from '../../calc/combat'
import { formatModifier, formatRange } from '../../calc/units'
import { ABILITY_LABELS, ATTACK_KIND_LABELS } from '../../labels'
import type { Attack } from '../../schema/combat'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

/** as propriedades só ganham coluna quando o centro é largo */
export const ATTACK_COLUMNS =
  'grid-cols-[minmax(0,1fr)_80px_70px_120px_16px] @min-[900px]:grid-cols-[minmax(0,280px)_100px_90px_170px_minmax(0,1fr)_16px]'

export const formatDc = (value: number) => `CD ${value}`

type Props = { sheet: CharacterSheet; attack: Attack; expanded: boolean; onToggle: () => void; onEdit: () => void }

export function AttackRow({ sheet, attack, expanded, onToggle, onEdit }: Props) {
  const bySave = attack.mode === 'save'
  const hit = bySave ? attackDc(sheet, attack) : attackRoll(sheet, attack)
  const format = bySave ? formatDc : formatModifier

  return (
    <ListRow
      expanded={expanded}
      onToggle={onToggle}
      columns={ATTACK_COLUMNS}
      edit={{ id: `edit-attack-${attack.id}`, label: `Editar ${attack.name}`, onClick: onEdit }}
      description={
        <p className="max-w-[75ch] whitespace-pre-wrap">{attack.description || 'Sem descrição.'}</p>
      }
    >
      <span className="min-w-0 font-semibold break-words">
        {attack.name}
        <span className="block text-label font-normal text-text-muted">{ATTACK_KIND_LABELS[attack.kind]}</span>
      </span>
      <span className="min-w-0 break-words">{formatRange(attack.range, sheet.settings.distanceUnit)}</span>
      <span className="font-semibold text-title">
        <DerivedValue derived={hit} format={format} />
        {bySave && (
          <span className="block text-label font-normal text-text-muted">
            {ABILITY_LABELS[attack.targetSave].short}
          </span>
        )}
        <OverrideNote derived={hit} format={format} />
      </span>
      <span className="min-w-0 break-words">
        {attack.damage.length === 0 && '—'}
        {attack.damage.map((line, index) => (
          <span key={index} className="block text-damage">
            {index > 0 && 'ou '}
            {damageText(sheet, attack, line)}
            <span className="block text-label text-text-muted">{line.type}</span>
          </span>
        ))}
      </span>
      <span className="hidden min-w-0 text-label break-words text-text-muted @min-[900px]:block">{attack.properties}</span>
    </ListRow>
  )
}
