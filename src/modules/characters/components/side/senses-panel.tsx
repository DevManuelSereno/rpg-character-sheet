import { Panel, PanelRow } from '../../../../components/ui/panel'
import { passiveScore, type PassiveSkill } from '../../calc/abilities'
import { formatDistance } from '../../calc/units'
import { SKILL_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

const PASSIVES: PassiveSkill[] = ['insight', 'investigation', 'perception']

export function SensesPanel({ sheet }: { sheet: CharacterSheet }) {
  return (
    <Panel title="Sentidos">
      <dl>
        {PASSIVES.map((skill) => {
          const passive = passiveScore(sheet, skill)
          return (
            <PanelRow key={skill} term={`${SKILL_LABELS[skill]} passiva`}>
              <span className="font-semibold">
                <DerivedValue derived={passive} />
              </span>
              <OverrideNote derived={passive} />
            </PanelRow>
          )
        })}
        {sheet.traits.senses.map((sense) => (
          <PanelRow key={sense.id} term={sense.name}>
            <span className="font-semibold">
              {sense.rangeM === null ? '' : formatDistance(sense.rangeM, sheet.settings.distanceUnit)}
            </span>
          </PanelRow>
        ))}
      </dl>
    </Panel>
  )
}
