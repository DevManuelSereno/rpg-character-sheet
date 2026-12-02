'use client'

import { EmptyState } from '../../../../components/ui/empty-state'
import { spellcasting } from '../../calc/spells'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS } from '../../labels'
import { useSheet } from '../../state/sheet-provider'
import { AdjustButton } from '../adjust/adjust-button'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { CastingDialog } from './casting-dialog'

/** uma linha por classe que conjura */
export function CastingPanel() {
  const { sheet } = useSheet()
  const casters = sheet.identity.classes.filter((entry) => entry.casting)

  return (
    <section aria-label="Conjuração" className="border-b border-border px-4 py-3">
      {casters.length === 0 && (
        <EmptyState>Nenhuma classe conjuradora. Marque uma na identidade para ver CD, ataque e preparadas.</EmptyState>
      )}
      {casters.map((entry) => {
        const info = spellcasting(sheet, entry.id)!
        const ability = ABILITY_LABELS[entry.casting!.ability].name
        return (
          <div key={entry.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border-soft py-2 first:pt-0 last:border-b-0 last:pb-0">
            <div className="min-w-32 flex-1">
              <b className="break-words">{entry.name || 'Classe sem nome'}</b>
              <div className="text-label text-text-muted">{ability}</div>
            </div>
            <div>
              <span className="block text-caption text-text-muted uppercase">CD</span>
              <span className="text-num-md text-title">
                <DerivedValue derived={info.dc} />
              </span>
              <OverrideNote derived={info.dc} />
            </div>
            <div>
              <span className="block text-caption text-text-muted uppercase">Ataque</span>
              <span className="text-num-md text-title">
                <DerivedValue derived={info.attack} format={formatModifier} />
              </span>
              <OverrideNote derived={info.attack} format={formatModifier} />
            </div>
            <div className={info.over ? 'text-damage' : ''}>
              <span className="block text-caption text-text-muted uppercase">Preparadas</span>
              <span className="text-num-md">
                {info.prepared}
                {info.max !== null && ` / ${info.max}`}
              </span>
              {info.over && <span className="block text-label">acima do limite</span>}
            </div>
            <AdjustButton
              label={`Ajustar a conjuração de ${entry.name || 'classe sem nome'}`}
              dialog={(close) => <CastingDialog entry={entry} onClose={close} />}
            />
          </div>
        )
      })}
    </section>
  )
}
