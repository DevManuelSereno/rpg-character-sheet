import { EmptyState } from '../../../../components/ui/empty-state'
import { Panel, PanelRow } from '../../../../components/ui/panel'
import { toolBonus } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS, PROFICIENCY_LABELS } from '../../labels'
import type { CharacterSheet } from '../../schema/sheet'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'

export function ToolsPanel({ sheet }: { sheet: CharacterSheet }) {
  const { tools } = sheet.traits

  return (
    <Panel title="Ferramentas">
      {tools.length === 0 ? (
        <EmptyState>Nenhuma ferramenta ainda. As ferramentas aparecem aqui, com o bônus.</EmptyState>
      ) : (
        <dl>
          {tools.map((tool) => {
            const bonus = toolBonus(sheet, tool.id)!
            return (
              <PanelRow
                key={tool.id}
                term={tool.name}
                detail={`${ABILITY_LABELS[tool.ability].short} · ${PROFICIENCY_LABELS[tool.level]}`}
              >
                <DerivedValue derived={bonus} format={formatModifier} />
                <OverrideNote derived={bonus} format={formatModifier} />
              </PanelRow>
            )
          })}
        </dl>
      )}
    </Panel>
  )
}
