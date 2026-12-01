import { Sparkles } from 'lucide-react'
import { Panel } from '../../../../components/ui/panel'
import { initiative, proficiencyBonus, totalLevel } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { classLine } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

export function IdentityCard({ sheet }: { sheet: CharacterSheet }) {
  const { identity } = sheet
  const species = [identity.species, identity.subspecies].filter(Boolean).join(' · ')
  const proficiency = proficiencyBonus(sheet)
  const initiativeBonus = initiative(sheet)

  return (
    <Panel label="Identidade">
      <div className="flex h-full gap-4">
        <div className="relative grid size-26 shrink-0 place-items-center self-start rounded-sm border border-border bg-surface-raised">
          <span aria-hidden="true" className="font-display text-name text-title">
            {identity.name.trim().charAt(0)}
          </span>
          <span className="clip-octagon-sm absolute -right-2 -bottom-2 grid size-8 place-items-center bg-accent text-data font-semibold text-on-accent">
            <span className="sr-only">Nível </span>
            {totalLevel(sheet)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-name break-words text-title">{identity.name}</h1>
          {identity.pronouns && <p className="text-label text-text-muted">{identity.pronouns}</p>}
          <ul className="mt-1 text-data">
            {identity.classes.map((entry) => (
              <li key={entry.id}>{classLine(entry)}</li>
            ))}
          </ul>
          <p className="text-data">{species || 'Espécie não informada'}</p>
          <p className="text-label text-text-muted">
            Antecedente: {identity.background || '—'} · Tendência: {identity.alignment || '—'}
          </p>
          {identity.playerName && <p className="text-label text-text-muted">Jogador: {identity.playerName}</p>}
          <p className="text-label text-text-muted">
            XP {identity.xp ?? '—'}
            {identity.xpNext !== null && ` / ${identity.xpNext}`}
          </p>
          <p className="mt-2 inline-flex min-h-7 items-center gap-2 rounded-full border border-border bg-surface-raised px-3 text-label">
            Bônus de proficiência
            <span className="text-data font-semibold text-title">
              <DerivedValue derived={proficiency} format={formatModifier} />
            </span>
          </p>
          <OverrideNote derived={proficiency} format={formatModifier} />
        </div>

        <div className="flex w-36 shrink-0 flex-col items-stretch gap-2">
          <p className="flex items-center justify-end gap-2 text-label text-text-muted">
            <Sparkles className={`size-4 ${identity.inspiration ? 'text-title' : ''}`} aria-hidden="true" />
            {identity.inspiration ? 'Inspirado' : 'Sem inspiração'}
          </p>
          <div className="mt-auto rounded-sm border border-border bg-surface-sunken px-3 py-2 text-right">
            <p className="flex items-center justify-between gap-2 text-data">
              Iniciativa
              <span className="text-num-md text-title">
                <DerivedValue derived={initiativeBonus} format={formatModifier} />
              </span>
            </p>
            <OverrideNote derived={initiativeBonus} format={formatModifier} />
          </div>
        </div>
      </div>
    </Panel>
  )
}
