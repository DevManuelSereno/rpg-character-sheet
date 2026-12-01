import { Panel } from '../../../../components/ui/panel'
import { ProficiencyMark } from '../../../../components/ui/proficiency'
import { skillBonus } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS, PROFICIENCY_LABELS, SKILL_IDS_BY_LABEL, SKILL_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

export function SkillsPanel({ sheet }: { sheet: CharacterSheet }) {
  return (
    <Panel title="Perícias">
      <ul>
        {SKILL_IDS_BY_LABEL.map((skill) => {
          const { level, ability } = sheet.skills[skill]
          const bonus = skillBonus(sheet, skill)
          return (
            <li
              key={skill}
              // colunas fixas: cada linha é uma grade própria, e as siglas precisam alinhar entre si
              className="grid min-h-8 grid-cols-[24px_minmax(0,1fr)_32px_44px] items-center gap-x-2 border-b border-border-soft py-1 last:border-b-0"
            >
              <ProficiencyMark level={level} label={PROFICIENCY_LABELS[level]} />
              <span className="text-data break-words">{SKILL_LABELS[skill]}</span>
              <span className="text-caption text-text-muted">{ABILITY_LABELS[ability].short}</span>
              <span className="text-right text-data font-semibold">
                <DerivedValue derived={bonus} format={formatModifier} />
              </span>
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
