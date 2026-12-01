import { Panel, PanelRow } from '../../../../components/ui/panel'
import { armorClass, walkSpeed } from '../../calc/defense'
import { formatDistance } from '../../calc/units'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

const OTHER_SPEEDS = [
  ['fly', 'Voo'],
  ['swim', 'Natação'],
  ['climb', 'Escalada'],
] as const

export function DefensePanel({ sheet }: { sheet: CharacterSheet }) {
  const { speed } = sheet.combat
  const unit = sheet.settings.distanceUnit
  const ac = armorClass(sheet)

  return (
    <Panel title="CA e deslocamento">
      <dl>
        <PanelRow term="Classe de Armadura">
          <span className="text-num-md text-title">
            <DerivedValue derived={ac} />
          </span>
          <OverrideNote derived={ac} />
        </PanelRow>
        <PanelRow term="Deslocamento">
          <span className="text-num-md">{formatDistance(walkSpeed(sheet), unit)}</span>
        </PanelRow>
        {OTHER_SPEEDS.filter(([key]) => speed[key] > 0).map(([key, label]) => (
          <PanelRow key={key} term={label}>
            {formatDistance(speed[key], unit)}
          </PanelRow>
        ))}
      </dl>
      {speed.notes && <p className="mt-2 text-label text-text-muted">{speed.notes}</p>}
    </Panel>
  )
}
