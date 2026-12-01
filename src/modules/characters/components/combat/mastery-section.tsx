import { Settings2 } from 'lucide-react'
import { Button } from '../../../../components/ui/button'
import { EmptyList } from '../../../../components/ui/empty-state'
import { ListRow } from '../../../../components/ui/list-row'
import { Section } from '../../../../components/ui/section'
import { newMastery } from '../../actions/records'
import { newId } from '../../schema/new-id'
import { useSheet } from '../../state/sheet-provider'
import { Draft } from '../sheet/draft'
import type { ListControls } from './list-controls'
import { MasteryEditor, MasteryMaxEditor } from './mastery-editors'

type Props = { open: boolean; onToggle: () => void; controls: ListControls }

export function MasterySection({ open: isOpen, onToggle, controls }: Props) {
  const { sheet } = useSheet()
  const { editing, row, open, done } = controls
  const { items, max } = sheet.mastery
  const finish = (focusId: string) => done(focusId, 'mastery')
  const add = () => open('mastery:new', 'mastery')

  return (
    <Section
      title="Maestria de armas"
      count={max === null ? items.length : `${items.length} / ${max}`}
      open={isOpen}
      onToggle={onToggle}
      add={{ id: 'add-mastery', label: 'Adicionar maestria', onClick: add }}
      extra={
        <Button
          id="mastery-limit"
          variant="ghost"
          className="mr-1 self-center"
          aria-label="Definir o limite de maestrias"
          onClick={() => open('mastery:max', 'mastery')}
        >
          <Settings2 className="size-4" aria-hidden="true" />
        </Button>
      }
    >
      {editing === 'mastery:max' && <MasteryMaxEditor onDone={finish} />}
      {editing === 'mastery:new' && (
        <Draft create={() => newMastery(newId())}>
          {(draft) => <MasteryEditor base={draft} isNew onDone={finish} />}
        </Draft>
      )}

      <ul>
        {items.map((mastery) =>
          editing === `mastery:${mastery.id}` ? (
            <li key={mastery.id}>
              <MasteryEditor base={mastery} isNew={false} onDone={finish} />
            </li>
          ) : (
            <ListRow
              key={mastery.id}
              {...row(mastery.id)}
              columns="grid-cols-[minmax(0,1fr)_16px]"
              edit={{
                id: `edit-mastery-${mastery.id}`,
                label: `Editar a maestria de ${mastery.weapon}`,
                onClick: () => open(`mastery:${mastery.id}`, 'mastery'),
              }}
              description={<p className="max-w-[75ch] whitespace-pre-wrap">{mastery.property}</p>}
            >
              <span className="min-w-0 break-words">
                <b>{mastery.weapon}</b> <span className="text-text-muted">{mastery.property}</span>
              </span>
            </ListRow>
          ),
        )}
      </ul>

      {items.length === 0 && editing !== 'mastery:new' && (
        <EmptyList action="Adicionar maestria" onAction={add}>
          Nenhuma maestria. Ela existe em algumas classes das regras de 2024.
        </EmptyList>
      )}
    </Section>
  )
}
