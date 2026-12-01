import { Panel } from '../../../../components/ui/panel'
import { ProficiencyMark } from '../../../../components/ui/proficiency'
import { cycleSkillProficiency } from '../../actions/traits'
import { skillBonus } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS, PROFICIENCY_LABELS, SKILL_IDS_BY_LABEL, SKILL_LABELS } from '../../labels'
import { useSheet } from '../../state/sheet-provider'
import { AdjustButton } from '../adjust/adjust-button'
import { SkillDialog } from '../adjust/skill-dialog'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

export function SkillsPanel() {
  const { sheet, apply } = useSheet()

  return (
    <Panel title="Perícias">
      {/* a lista avança sobre o recuo do painel: é onde cabem o nome e a engrenagem */}
      <ul className="-mx-2">
        {SKILL_IDS_BY_LABEL.map((skill) => {
          const { level, ability } = sheet.skills[skill]
          const bonus = skillBonus(sheet, skill)
          return (
            <li
              key={skill}
              // colunas fixas: cada linha é uma grade própria, e as siglas precisam alinhar entre si
              className="grid min-h-8 grid-cols-[24px_minmax(0,1fr)_28px_36px_24px] items-center gap-x-1 border-b border-border-soft py-1 last:border-b-0"
            >
              <ProficiencyMark
                level={level}
                label={`${SKILL_LABELS[skill]}: ${PROFICIENCY_LABELS[level]}. Alternar`}
                onClick={() => apply((current) => cycleSkillProficiency(current, skill))}
              />
              <span className="text-data break-words">{SKILL_LABELS[skill]}</span>
              <span className="text-caption text-text-muted">{ABILITY_LABELS[ability].short}</span>
              <span className="text-right text-data font-semibold">
                <DerivedValue derived={bonus} format={formatModifier} />
              </span>
              <AdjustButton
                label={`Ajustar ${SKILL_LABELS[skill]}`}
                dialog={(close) => <SkillDialog skill={skill} onClose={close} />}
              />
              {bonus.overridden && (
                <span className="col-span-full text-right">
                  <OverrideNote derived={bonus} format={formatModifier} />
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
