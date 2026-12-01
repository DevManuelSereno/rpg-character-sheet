'use client'

import { Check, Pencil, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '../../../../components/ui/button'
import { Panel } from '../../../../components/ui/panel'
import { toggleInspiration } from '../../actions/identity'
import { initiative, proficiencyBonus, totalLevel } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { classLine } from '../../labels'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { AdjustButton } from '../adjust/adjust-button'
import { ModifierDialog } from '../adjust/modifier-dialog'
import { ProficiencyDialog } from '../adjust/proficiency-dialog'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { IdentityEditor } from './identity-form'

export function IdentityCard() {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  // depois de salvar ou cancelar, o foco volta ao lápis
  const returning = useRef(false)
  const { identity } = sheet
  const species = [identity.species, identity.subspecies].filter(Boolean).join(' · ')
  const proficiency = proficiencyBonus(sheet)
  const initiativeBonus = initiative(sheet)

  if (editor.slot.key === 'identity') {
    return (
      <Panel label="Identidade">
        {/* a página continua com título enquanto o nome está no formulário */}
        <h1 className="sr-only">{identity.name}</h1>
        <IdentityEditor
          onDone={() => {
            returning.current = true
            editor.close()
          }}
        />
      </Panel>
    )
  }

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
          <div className="mt-2 flex items-center gap-1">
            <p className="inline-flex min-h-7 items-center gap-2 rounded-full border border-border bg-surface-raised px-3 text-label">
              Bônus de proficiência
              <span className="text-data font-semibold text-title">
                <DerivedValue derived={proficiency} format={formatModifier} />
              </span>
            </p>
            <AdjustButton
              label="Ajustar o bônus de proficiência"
              dialog={(close) => <ProficiencyDialog onClose={close} />}
            />
          </div>
          <OverrideNote derived={proficiency} format={formatModifier} />
        </div>

        <div className="flex w-36 shrink-0 flex-col items-stretch gap-2">
          <button
            type="button"
            aria-label="Editar a identidade"
            ref={(node) => {
              if (node && returning.current) {
                returning.current = false
                node.focus()
              }
            }}
            onClick={() => editor.open('identity')}
            className="grid size-8 place-items-center self-end rounded-sm border border-transparent text-text-muted transition hover:border-border hover:bg-surface-raised hover:text-title"
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
          <Button
            aria-pressed={identity.inspiration}
            onClick={() => apply(toggleInspiration)}
            className="aria-pressed:border-title aria-pressed:text-title"
          >
            {identity.inspiration ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            Inspiração
          </Button>
          <div className="mt-auto rounded-sm border border-border bg-surface-sunken py-1 pr-1 pl-3 text-right">
            <div className="flex items-center justify-between gap-1 text-data">
              Iniciativa
              <span className="ml-auto text-num-md text-title">
                <DerivedValue derived={initiativeBonus} format={formatModifier} />
              </span>
              <AdjustButton
                label="Ajustar a iniciativa"
                dialog={(close) => <ModifierDialog which="initiative" onClose={close} />}
              />
            </div>
            <OverrideNote derived={initiativeBonus} format={formatModifier} />
          </div>
        </div>
      </div>
    </Panel>
  )
}
