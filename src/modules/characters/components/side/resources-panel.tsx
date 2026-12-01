'use client'

import { Pencil, Plus } from 'lucide-react'
import { EmptyState } from '../../../../components/ui/empty-state'
import { IconButton } from '../../../../components/ui/icon-button'
import { Panel } from '../../../../components/ui/panel'
import { Pips } from '../../../../components/ui/pips'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { newResource } from '../../actions/records'
import { spendUse } from '../../actions/rest'
import { remaining } from '../../calc/derived'
import { RECOVER_LABELS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'
import { Draft } from '../sheet/draft'
import { ResourceEditor } from './resource-editor'

export function ResourcesPanel() {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const focusLater = useFocusTarget()
  const isDraft = editor.slot.key === 'resource:new'

  function done(focusId: string) {
    focusLater(focusId)
    editor.close()
  }

  return (
    <Panel
      title="Recursos"
      aside={
        <IconButton id="add-resource" aria-label="Adicionar recurso" onClick={() => editor.open('resource:new')}>
          <Plus className="size-4" aria-hidden="true" />
        </IconButton>
      }
    >
      {isDraft && (
        <div className="-mx-4 mb-2">
          <Draft create={() => newResource(newId())}>
            {(draft) => <ResourceEditor base={draft} isNew onDone={done} />}
          </Draft>
        </div>
      )}
      {sheet.resources.length === 0 && !isDraft && (
        <EmptyState>Nenhum recurso. Os usos limitados aparecem aqui.</EmptyState>
      )}
      <ul>
        {sheet.resources.map((resource) =>
          editor.slot.key === `resource:${resource.id}` ? (
            <li key={resource.id} className="-mx-4 py-2">
              <ResourceEditor base={resource} isNew={false} onDone={done} />
            </li>
          ) : (
            <li key={resource.id} className="border-b border-border-soft py-2 first:pt-0 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 text-data break-words">{resource.name}</p>
                <IconButton
                  id={`edit-resource-${resource.id}`}
                  aria-label={`Editar o recurso ${resource.name}`}
                  onClick={() => editor.open(`resource:${resource.id}`)}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
              <Pips
                label={resource.name}
                total={resource.total}
                filled={remaining(resource.total, resource.used)}
                words={{ filled: 'disponível, gastar', empty: 'gasto, recuperar' }}
                onToggle={(available) => apply((current) => spendUse(current, resource.id, available ? 1 : -1))}
              />
              <p className="text-label text-text-muted">{RECOVER_LABELS[resource.recover]}</p>
            </li>
          ),
        )}
      </ul>
    </Panel>
  )
}
