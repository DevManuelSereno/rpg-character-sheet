import { Panel, PanelRow } from '../../../../components/ui/panel'
import { armorClass, walkSpeed } from '../../calc/defense'
import { formatDistance } from '../../calc/units'
import type { CharacterSheet } from '../../schema/sheet'
import { AdjustButton } from '../adjust/adjust-button'
import { ModifierDialog } from '../adjust/modifier-dialog'
import { SpeedDialog } from '../adjust/speed-dialog'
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
          <div className="flex items-center justify-end gap-1">
            <span className="text-num-md text-title">
              <DerivedValue derived={ac} />
            </span>
            <AdjustButton
              label="Ajustar a Classe de Armadura"
              dialog={(close) => <ModifierDialog which="armorClass" onClose={close} />}
            />
          </div>
          <OverrideNote derived={ac} />
        </PanelRow>
        <PanelRow term="Deslocamento">
          <div className="flex items-center justify-end gap-1">
            <span className="text-num-md">{formatDistance(walkSpeed(sheet), unit)}</span>
            <AdjustButton label="Ajustar o deslocamento" dialog={(close) => <SpeedDialog onClose={close} />} />
          </div>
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
