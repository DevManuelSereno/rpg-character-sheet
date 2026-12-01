'use client'

import { Pencil, Plus } from 'lucide-react'
import { EmptyState } from '../../../../components/ui/empty-state'
import { IconButton } from '../../../../components/ui/icon-button'
import { Panel } from '../../../../components/ui/panel'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { newTool } from '../../actions/traits'
import { toolBonus } from '../../calc/abilities'
import { formatModifier } from '../../calc/units'
import { ABILITY_LABELS, PROFICIENCY_LABELS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { DerivedValue, OverrideNote } from '../sheet/derived-value'
import { Draft } from '../sheet/draft'
import { ToolEditor } from './tool-editor'

export function ToolsPanel() {
  const { sheet } = useSheet()
  const editor = useEditor()
  const focusLater = useFocusTarget()
  const { tools } = sheet.traits
  const isDraft = editor.slot.key === 'tool:new'

  function done(focusId: string) {
    focusLater(focusId)
    editor.close()
  }

  return (
    <Panel
      title="Ferramentas"
      aside={
        <IconButton id="add-tool" aria-label="Adicionar ferramenta" onClick={() => editor.open('tool:new')}>
          <Plus className="size-4" aria-hidden="true" />
        </IconButton>
      }
    >
      {isDraft && (
        <div className="-mx-4 mb-2">
          <Draft create={() => newTool(newId())}>
            {(draft) => <ToolEditor base={draft} isNew onDone={done} />}
          </Draft>
        </div>
      )}
      {tools.length === 0 && !isDraft && (
        <EmptyState>Nenhuma ferramenta ainda. As ferramentas aparecem aqui, com o bônus.</EmptyState>
      )}
      <ul>
        {tools.map((tool) => {
          if (editor.slot.key === `tool:${tool.id}`) {
            return (
              <li key={tool.id} className="-mx-4 py-2">
                <ToolEditor base={tool} isNew={false} onDone={done} />
              </li>
            )
          }
          const bonus = toolBonus(sheet, tool.id)!
          return (
            <li
              key={tool.id}
              className="flex items-center justify-between gap-2 border-b border-border-soft py-1.5 last:border-b-0"
            >
              <p className="min-w-0 text-data break-words">
                {tool.name}
                <span className="block text-label text-text-muted">
                  {ABILITY_LABELS[tool.ability].short} · {PROFICIENCY_LABELS[tool.level]}
                </span>
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <div className="text-right text-data font-semibold">
                  <DerivedValue derived={bonus} format={formatModifier} />
                  <OverrideNote derived={bonus} format={formatModifier} />
                </div>
                <IconButton
                  id={`edit-tool-${tool.id}`}
                  aria-label={`Editar a ferramenta ${tool.name}`}
                  onClick={() => editor.open(`tool:${tool.id}`)}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
