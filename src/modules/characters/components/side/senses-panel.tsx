'use client'

import { useState } from 'react'
import { TextField } from '../../../../components/ui/field'
import { PanelRow } from '../../../../components/ui/panel'
import { TagAdder } from '../../../../components/ui/tag-adder'
import { TagGroup } from '../../../../components/ui/tags'
import { removeSense, saveSense, setPassiveOverride } from '../../actions/traits'
import { passiveScore, type PassiveSkill } from '../../calc/abilities'
import { formatDistance } from '../../calc/units'
import { parsePassive, parseSense } from '../../forms/sense'
import { SKILL_LABELS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useSheet } from '../../state/sheet-provider'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { EditablePanel } from './editable-panel'

const PASSIVES: PassiveSkill[] = ['insight', 'investigation', 'perception']
const passiveName = (skill: PassiveSkill) => `${SKILL_LABELS[skill]} passiva`
const ADD_SENSE = 'add-sense'

export function SensesPanel() {
  const { sheet, apply } = useSheet()
  const { senses } = sheet.traits
  const unit = sheet.settings.distanceUnit
  const labels = senses.map((sense) =>
    sense.rangeM === null ? sense.name : `${sense.name} ${formatDistance(sense.rangeM, unit)}`,
  )

  return (
    <EditablePanel title="Sentidos" name="senses">
      {(editing) =>
        editing ? (
          <>
            {PASSIVES.map((skill, index) => (
              <PassiveField key={skill} skill={skill} autoFocus={index === 0} />
            ))}
            <TagGroup
              label="Outros sentidos"
              items={labels}
              onRemove={(index) => {
                document.getElementById(ADD_SENSE)?.focus()
                apply((current) => removeSense(current, senses[index]!.id))
              }}
            >
              <TagAdder
                id={ADD_SENSE}
                label="Adicionar sentido"
                placeholder="Nome e alcance"
                onAdd={(text) => {
                  const result = parseSense(text, unit)
                  if (!result.ok) return result.errors.sense!
                  apply((current) => saveSense(current, { id: newId(), ...result.value }))
                  return null
                }}
              />
            </TagGroup>
          </>
        ) : (
          <dl>
            {PASSIVES.map((skill) => {
              const passive = passiveScore(sheet, skill)
              return (
                <PanelRow key={skill} term={passiveName(skill)}>
                  <span className="font-semibold">
                    <DerivedValue derived={passive} />
                  </span>
                  <OverrideNote derived={passive} />
                </PanelRow>
              )
            })}
            {senses.map((sense) => (
              <PanelRow key={sense.id} term={sense.name}>
                <span className="font-semibold">
                  {sense.rangeM === null ? '' : formatDistance(sense.rangeM, unit)}
                </span>
              </PanelRow>
            ))}
          </dl>
        )
      }
    </EditablePanel>
  )
}

// fora do componente para o React chamar só quando o campo aparece
const focusOnMount = (node: HTMLInputElement | null) => node?.focus()

/** salva enquanto se digita, desde que seja um número; em branco volta ao cálculo */
function PassiveField({ skill, autoFocus }: { skill: PassiveSkill; autoFocus: boolean }) {
  const { sheet, apply } = useSheet()
  const [text, setText] = useState(() => String(sheet.traits.passiveOverrides[skill] ?? ''))
  const parsed = parsePassive(text)

  return (
    <TextField
      ref={autoFocus ? focusOnMount : undefined}
      data-blocks-close
      label={passiveName(skill)}
      inputMode="numeric"
      placeholder={String(passiveScore(sheet, skill).calculated)}
      value={text}
      error={parsed.ok ? undefined : parsed.errors.passive}
      onChange={(event) => {
        setText(event.target.value)
        const typed = parsePassive(event.target.value)
        if (typed.ok) apply((current) => setPassiveOverride(current, skill, typed.value))
      }}
    />
  )
}
