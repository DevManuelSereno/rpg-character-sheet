import { Check, Star } from 'lucide-react'
import { ListRow } from '../../../../components/ui/list-row'
import { spellcasting } from '../../calc/spells'
import { formatModifier, formatRange } from '../../calc/units'
import { ABILITY_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import type { Spell } from '../../schema/spells'

/** tempo e duração só ganham coluna quando o centro é largo */
export const SPELL_COLUMNS =
  'grid-cols-[minmax(0,1fr)_80px_80px_90px_16px] @min-[900px]:grid-cols-[minmax(0,1fr)_90px_130px_80px_80px_90px_16px]'

function resolution(sheet: CharacterSheet, spell: Spell): string {
  if (spell.resolution === 'none') return '—'
  const info = spell.classId ? spellcasting(sheet, spell.classId) : null
  const save = ABILITY_LABELS[spell.targetSave].short
  if (spell.resolution === 'attack') return info ? formatModifier(info.attack.value) : 'Ataque'
  return info ? `CD ${info.dc.value} ${save}` : `Salv. ${save}`
}

function components({ components: c }: Spell): string {
  const list = [c.v && 'V', c.s && 'S', c.m && `M${c.material ? ` (${c.material})` : ''}`].filter(Boolean)
  return list.join(', ') || '—'
}

type Props = {
  sheet: CharacterSheet
  spell: Spell
  expanded: boolean
  onToggle: () => void
  onEdit: () => void
  onPrepare: (on: boolean) => void
}

export function SpellRow({ sheet, spell, expanded, onToggle, onEdit, onPrepare }: Props) {
  const unit = sheet.settings.distanceUnit
  const caster = sheet.identity.classes.find((entry) => entry.id === spell.classId)
  const facts: [string, string][] = [
    ['Tempo', spell.castingTime],
    ['Alcance', formatRange(spell.range, unit)],
    ['Alvo ou área', spell.target],
    ['Duração', spell.duration],
    ['Componentes', components(spell)],
    ['Classe', caster ? caster.name || 'Classe sem nome' : 'Outra origem'],
    ['Regras', spell.meta.rules],
  ]

  return (
    <ListRow
      expanded={expanded}
      onToggle={onToggle}
      columns={SPELL_COLUMNS}
      edit={{ id: `edit-spell-${spell.id}`, label: `Editar ${spell.name}`, onClick: onEdit }}
      lead={
        spell.level === 0 ? (
          <span className="block size-6" aria-hidden="true" />
        ) : spell.alwaysPrepared ? (
          <span
            role="img"
            aria-label={`${spell.name}: sempre preparada`}
            title="Sempre preparada"
            className="grid size-6 place-items-center text-title"
          >
            <Star className="size-4" aria-hidden="true" />
          </span>
        ) : (
          <button
            type="button"
            aria-pressed={spell.prepared}
            aria-label={`Preparada: ${spell.name}`}
            title={spell.prepared ? 'Preparada' : 'Não preparada'}
            onClick={() => onPrepare(!spell.prepared)}
            className="grid size-6 place-items-center rounded-sm border border-border-control bg-surface-raised text-title transition hover:border-title aria-pressed:border-title"
          >
            {spell.prepared && <Check className="size-4" aria-hidden="true" />}
          </button>
        )
      }
      description={
        <>
          <dl className="mb-2 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-label">{term}</dt>
                <dd className="text-data text-text">{value || '—'}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-[75ch] whitespace-pre-wrap">{spell.description || 'Sem descrição.'}</p>
        </>
      }
    >
      <span className="min-w-0 font-semibold break-words">
        {spell.name}
        {spell.concentration && <Tag short="C" full="Concentração" />}
        {spell.ritual && <Tag short="R" full="Ritual" />}
        <span className="block text-label font-normal text-text-muted">
          {[spell.school, spell.castingTime].filter(Boolean).join(' · ')}
        </span>
      </span>
      <span className="hidden min-w-0 break-words @min-[900px]:block">{spell.castingTime}</span>
      <span className="hidden min-w-0 break-words @min-[900px]:block">{spell.duration}</span>
      <span className="min-w-0 break-words">{spell.range ? formatRange(spell.range, unit) : '—'}</span>
      <span className="min-w-0 font-semibold break-words text-title">{resolution(sheet, spell)}</span>
      <span className="min-w-0 break-words">{spell.effect || '—'}</span>
    </ListRow>
  )
}

function Tag({ short, full }: { short: string; full: string }) {
  return (
    <span title={full} className="ml-2 rounded-full border border-border px-2 text-label font-normal text-text-muted">
      {short}
      <span className="sr-only">{full.slice(1)}</span>
    </span>
  )
}
