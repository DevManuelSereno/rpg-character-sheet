import { ProficiencyMark } from '../../../../components/ui/proficiency'
import { abilityModifier, abilityScore, savingThrow } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS, PROFICIENCY_LABELS } from '../../labels'
import { ABILITIES } from '../../schema/common'
import type { CharacterSheet } from '../../schema/sheet'
import { AbilityDialog } from '../adjust/ability-dialog'
import { AdjustButton } from '../adjust/adjust-button'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

export function AbilityMedallions({ sheet }: { sheet: CharacterSheet }) {
  return (
    <ul aria-label="Atributos" className="grid min-w-0 grid-cols-6 gap-3">
      {ABILITIES.map((ability) => {
        const score = abilityScore(sheet, ability)
        const save = savingThrow(sheet, ability)
        const proficiency = sheet.abilities[ability].save.proficient ? 1 : 0
        return (
          // o fundo de 1 px à mostra faz a borda: `border` seria cortada junto com os cantos
          <li key={ability} className="clip-octagon min-w-0 bg-border p-px">
            <div className="clip-octagon relative flex h-full flex-col items-center gap-1 bg-linear-to-b from-row-hover to-surface-sunken px-1 pt-7 pb-4 text-center">
              {/* recuada do canto, que o octógono corta */}
              <AdjustButton
                label={`Ajustar ${ABILITY_LABELS[ability].name}`}
                className="absolute top-1 right-3"
                dialog={(close) => <AbilityDialog ability={ability} onClose={close} />}
              />
              <p className="font-display text-short text-title">{ABILITY_LABELS[ability].name}</p>
              <p className="text-num-lg">{formatModifier(abilityModifier(score.value))}</p>
              <p className="text-label text-text-muted">
                valor{' '}
                <span className="font-semibold text-text">
                  <DerivedValue derived={score} />
                </span>
                <OverrideNote derived={score} />
              </p>
              <p className="flex items-center justify-center gap-1 text-label text-text-muted">
                <ProficiencyMark level={proficiency} label={`Salvaguarda: ${PROFICIENCY_LABELS[proficiency]}`} />
                <span aria-hidden="true">save</span>
                <span className="font-semibold text-text">
                  <DerivedValue derived={save} format={formatModifier} />
                </span>
              </p>
              <p>
                <OverrideNote derived={save} format={formatModifier} />
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
